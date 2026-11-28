/**
 * Utilities for decoding, extracting, deduplicating, and structuring
 * rate/property notes returned from check-rates API across all suppliers.
 */

const NAMED_ENTITIES = {
    '&quot;': '"',
    '&apos;': "'",
    '&#39;': "'",
    '&#039;': "'",
    '&lt;': '<',
    '&gt;': '>',
    '&nbsp;': ' ',
    '&ndash;': '–',
    '&mdash;': '—',
    '&rsquo;': "'",
    '&lsquo;': "'",
    '&rdquo;': '"',
    '&ldquo;': '"',
    '&bull;': '•',
    '&hellip;': '…',
    '&euro;': '€',
    '&pound;': '£',
    '&yen;': '¥',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™'
};

/**
 * Safely decodes HTML entities (including double-encoded numeric & named entities)
 * without touching innerHTML.
 */
export const decodeHtmlEntities = (text) => {
    if (!text || typeof text !== 'string') return text || '';

    const decodeOnce = (str) =>
        str
            .replace(/&(?:quot|apos|lt|gt|nbsp|ndash|mdash|rsquo|lsquo|rdquo|ldquo|bull|hellip|euro|pound|yen|copy|reg|trade);|&#0?39;/gi, (match) => {
                const key = match.toLowerCase();
                return NAMED_ENTITIES[key] ?? match;
            })
            .replace(/&#(\d+);/g, (_, dec) => {
                const code = parseInt(dec, 10);
                return Number.isFinite(code) ? String.fromCodePoint(code) : _;
            })
            .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
                const code = parseInt(hex, 16);
                return Number.isFinite(code) ? String.fromCodePoint(code) : _;
            })
            .replace(/&amp;/gi, '&');

    // Run two passes to cleanly resolve double-encoded entities such as &amp;#039;
    let decoded = decodeOnce(text);
    if (/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/i.test(decoded)) {
        decoded = decodeOnce(decoded);
    }
    return decoded;
};

/**
 * Known structured section definitions commonly returned by Expedia, WebBeds,
 * DidaTravel, Paximum, Hotelbeds, and TravelgateX check-rates responses.
 */
const SECTION_DEFINITIONS = [
    {
        pattern: 'Check-?In\\s+special\\s+instructions|Special\\s+check-?in\\s+instructions|Special\\s+instructions',
        key: 'specialInstructions',
        icon: 'concierge',
        tone: 'indigo'
    },
    {
        pattern: 'Check-?In\\s+instructions|Check-?in\\s+details|Arrival\\s+instructions',
        key: 'checkInInstructions',
        icon: 'login',
        tone: 'blue'
    },
    {
        pattern: 'Mandatory\\s+fees?',
        key: 'mandatoryFees',
        icon: 'payments',
        tone: 'rose'
    },
    {
        pattern: 'Optional\\s+fees?',
        key: 'optionalFees',
        icon: 'receipt_long',
        tone: 'amber'
    },
    {
        pattern: 'Know\\s+before\\s+you\\s+go',
        key: 'knowBeforeYouGo',
        icon: 'info',
        tone: 'slate'
    },
    {
        pattern: 'Tax\\s+Recovery\\s+Charges[^:\\n]*|Taxes\\s+and\\s+fees',
        key: 'taxAndFees',
        icon: 'account_balance',
        tone: 'emerald',
        keepRawHeading: true
    },
    {
        pattern: 'Renovations(?:\\s+and\\s+closures)?',
        key: 'renovations',
        icon: 'construction',
        tone: 'amber'
    },
    {
        pattern: 'Property\\s+policies|Hotel\\s+policies|Policies',
        key: 'policies',
        icon: 'policy',
        tone: 'slate'
    },
    {
        pattern: 'Important\\s+(?:information|notice|notes?)',
        key: 'importantInfo',
        icon: 'campaign',
        tone: 'amber'
    },
    {
        pattern: 'Minimum\\s+check-?in\\s+age',
        key: 'checkInInstructions',
        icon: 'badge',
        tone: 'blue',
        keepRawHeading: true
    },
    {
        pattern: 'Extra\\s+fees?|Resort\\s+fees?|Fees',
        key: 'fees',
        icon: 'payments',
        tone: 'amber'
    }
];

const COMBINED_HEADER_PATTERN = SECTION_DEFINITIONS.map((def) => def.pattern).join('|');
// Matches a section header at the start of string, after newline, or after a comma/period/semicolon delimiter
const SECTION_SPLIT_REGEX = new RegExp(
    `(?:^|[\\n\\r]+|(?<=[.,;])\\s*,?\\s*|,)\\s*(${COMBINED_HEADER_PATTERN})\\s*:`,
    'gi'
);

const RICH_HTML_REGEX = /<(?!\/?br\s*\/?>)(?:p|ul|ol|li|div|b|strong|i|em|h[1-6]|span|table|tr|td|th|a|section|article)\b[^>]*>/i;

const matchSectionDefinition = (rawHeader) => {
    const trimmed = (rawHeader || '').trim();
    for (const def of SECTION_DEFINITIONS) {
        const rx = new RegExp(`^(?:${def.pattern})$`, 'i');
        if (rx.test(trimmed)) {
            return def;
        }
    }
    return {
        key: 'general',
        icon: 'info',
        tone: 'slate',
        keepRawHeading: true
    };
};

/**
 * Splits a section body into structured bullet items, paragraphs, footnotes, and badges.
 */
const parseSectionBody = (rawBody) => {
    let body = (rawBody || '')
        .replace(/^\s*[,;]+\s*/, '')
        .replace(/\s*,\s*$/, '')
        .trim();

    if (!body) {
        return { items: [], paragraphs: [], footnote: null, badges: [] };
    }

    // Extract prominent trailing badges like "NON-REFUNDABLE RATE"
    const badges = [];
    const nonRefMatch = body.match(/(?:\.\s*|\s+)(NON-REFUNDABLE(?:\s+RATE)?)\s*\.?$/);
    if (nonRefMatch) {
        badges.push(nonRefMatch[1].trim());
        body = body.slice(0, nonRefMatch.index).trim();
        if (body && !/[.!?]$/.test(body)) {
            body += '.';
        }
    }

    // Extract common supplier fee disclaimer footnote if attached at the end of a bullet list
    let footnote = null;
    const disclaimerIdx = body.search(/The above list may not be comprehensive\./i);
    if (disclaimerIdx > 0) {
        footnote = body.slice(disclaimerIdx).trim();
        body = body.slice(0, disclaimerIdx).trim();
    }

    // Check if body uses newline bullets or inline " - " bullet lists (Expedia/WebBeds style)
    const startsWithBullet = /^\s*[-•*]\s+/.test(body);
    const hasNewlineBullets = /\n\s*[-•*]\s+/.test(body);
    const inlineDashMatches = body.match(/\s+-\s+(?=[A-Z0-9])/g) || [];

    if (startsWithBullet || hasNewlineBullets || inlineDashMatches.length >= 2) {
        const cleaned = body.replace(/^\s*[-•*]\s+/, '');
        const splitRegex =
            startsWithBullet || inlineDashMatches.length >= 2
                ? /\n\s*[-•*]\s+|\s+-\s+(?=[A-Z0-9])|\n+/
                : /\n\s*[-•*]\s+|\n+/;

        const items = cleaned
            .split(splitRegex)
            .map((item) => item.replace(/^\s*[-•*]\s+/, '').trim())
            .filter(Boolean);

        return { items, paragraphs: [], footnote, badges };
    }

    const paragraphs = body
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);

    return { items: [], paragraphs, footnote, badges };
};

/**
 * Parses a single raw note string into structured renderable sections.
 */
export const parseRateNoteToSections = (rawNote) => {
    if (!rawNote || typeof rawNote !== 'string') return [];

    const decoded = decodeHtmlEntities(rawNote).trim();
    if (!decoded) return [];

    // Preserve rich HTML notes (sanitized via DOMPurify at render time)
    if (RICH_HTML_REGEX.test(decoded)) {
        return [
            {
                key: 'general',
                rawHeading: null,
                keepRawHeading: false,
                icon: 'info',
                tone: 'slate',
                type: 'html',
                html: decoded,
                items: [],
                paragraphs: [],
                footnote: null,
                badges: []
            }
        ];
    }

    // Convert simple <br> tags to newlines before section parsing
    const normalizedText = decoded.replace(/<br\s*\/?>/gi, '\n').replace(/\r\n/g, '\n');

    const matches = [];
    SECTION_SPLIT_REGEX.lastIndex = 0;
    let m;
    while ((m = SECTION_SPLIT_REGEX.exec(normalizedText)) !== null) {
        matches.push({
            fullStart: m.index,
            contentStart: m.index + m[0].length,
            rawHeading: m[1].trim()
        });
    }

    if (matches.length === 0) {
        const parsed = parseSectionBody(normalizedText);
        return [
            {
                key: 'general',
                rawHeading: null,
                keepRawHeading: false,
                icon: 'info',
                tone: 'slate',
                type: 'structured',
                ...parsed
            }
        ];
    }

    const sections = [];

    // Capture any leading text before the first recognized section header
    const leadingText = normalizedText.slice(0, matches[0].fullStart).replace(/^[\s,]+|[\s,]+$/g, '');
    if (leadingText) {
        const parsedLead = parseSectionBody(leadingText);
        if (parsedLead.items.length || parsedLead.paragraphs.length || parsedLead.badges.length) {
            sections.push({
                key: 'general',
                rawHeading: null,
                keepRawHeading: false,
                icon: 'info',
                tone: 'slate',
                type: 'structured',
                ...parsedLead
            });
        }
    }

    for (let i = 0; i < matches.length; i++) {
        const current = matches[i];
        const next = matches[i + 1];
        const bodySlice = normalizedText.slice(current.contentStart, next ? next.fullStart : normalizedText.length);
        const def = matchSectionDefinition(current.rawHeading);
        const parsed = parseSectionBody(bodySlice);

        if (parsed.items.length || parsed.paragraphs.length || parsed.footnote || parsed.badges.length) {
            sections.push({
                key: def.key,
                rawHeading: current.rawHeading,
                keepRawHeading: Boolean(def.keepRawHeading),
                icon: def.icon,
                tone: def.tone,
                type: 'structured',
                ...parsed
            });
        }
    }

    return sections;
};

const normalizeNotesArray = (notes) => {
    if (!notes) return [];
    const list = Array.isArray(notes) ? notes : [notes];
    return list
        .filter((item) => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim());
};

/**
 * Extracts and deduplicates all rate notes from checkRatesData (rooms[].rates[].notes),
 * with safe fallbacks to top-level checkRatesData.notes, selectedRooms, and hotel.rateNotes.
 */
export const extractRateNotes = ({ checkRatesData = null, selectedRooms = [], hotel = null } = {}) => {
    const perRoomEntries = [];

    // 1. Primary source: check-rates response rooms[].rates[].notes
    if (Array.isArray(checkRatesData?.rooms) && checkRatesData.rooms.length > 0) {
        checkRatesData.rooms.forEach((room, idx) => {
            const roomNotes = [];
            if (Array.isArray(room?.rates)) {
                room.rates.forEach((rate) => {
                    roomNotes.push(...normalizeNotesArray(rate?.notes));
                });
            }
            if (room?.notes) {
                roomNotes.push(...normalizeNotesArray(room.notes));
            }
            const uniqueRoomNotes = [...new Set(roomNotes)];
            if (uniqueRoomNotes.length > 0) {
                const roomName = decodeHtmlEntities(room?.name || selectedRooms?.[idx]?.name || '');
                perRoomEntries.push({
                    roomIndex: idx,
                    roomName,
                    notes: uniqueRoomNotes
                });
            }
        });
    }

    // 2. Fallback: selectedRooms[].hubRateModel.notes or selectedRooms[].notes
    if (perRoomEntries.length === 0 && Array.isArray(selectedRooms) && selectedRooms.length > 0) {
        selectedRooms.forEach((room, idx) => {
            const roomNotes = [
                ...normalizeNotesArray(room?.hubRateModel?.notes),
                ...normalizeNotesArray(room?.notes)
            ];
            const uniqueRoomNotes = [...new Set(roomNotes)];
            if (uniqueRoomNotes.length > 0) {
                perRoomEntries.push({
                    roomIndex: idx,
                    roomName: decodeHtmlEntities(room?.name || ''),
                    notes: uniqueRoomNotes
                });
            }
        });
    }

    // 3. Top-level hotel / checkRatesData fallback notes
    const topLevelNotes = [
        ...normalizeNotesArray(checkRatesData?.notes),
        ...normalizeNotesArray(hotel?.rateNotes)
    ];

    const allUniqueNotes = [];
    const seen = new Set();
    const pushUnique = (note) => {
        const key = note.replace(/\s+/g, ' ').trim();
        if (key && !seen.has(key)) {
            seen.add(key);
            allUniqueNotes.push(note);
        }
    };

    perRoomEntries.forEach((entry) => entry.notes.forEach(pushUnique));
    topLevelNotes.forEach(pushUnique);

    if (allUniqueNotes.length === 0) {
        return {
            hasNotes: false,
            allNotes: [],
            groups: [],
            totalSectionsCount: 0,
            hasNonRefundableNotice: false
        };
    }

    // Determine whether multi-room entries actually have distinct notes
    const roomSignatures = perRoomEntries.map((entry) =>
        entry.notes.map((n) => n.replace(/\s+/g, ' ').trim()).join('||')
    );
    const hasDistinctRoomNotes =
        perRoomEntries.length > 1 && new Set(roomSignatures).size > 1;

    let groups = [];
    if (hasDistinctRoomNotes) {
        groups = perRoomEntries.map((entry) => ({
            roomIndex: entry.roomIndex,
            roomName: entry.roomName,
            sections: entry.notes.flatMap(parseRateNoteToSections)
        }));
        const extraTopNotes = topLevelNotes.filter((n) => {
            const norm = n.replace(/\s+/g, ' ').trim();
            return !perRoomEntries.some((entry) =>
                entry.notes.some((rn) => rn.replace(/\s+/g, ' ').trim() === norm)
            );
        });
        if (extraTopNotes.length > 0) {
            groups.push({
                roomIndex: null,
                roomName: null,
                sections: extraTopNotes.flatMap(parseRateNoteToSections)
            });
        }
    } else {
        groups = [
            {
                roomIndex: null,
                roomName: null,
                sections: allUniqueNotes.flatMap(parseRateNoteToSections)
            }
        ];
    }

    const totalSectionsCount = groups.reduce((acc, g) => acc + g.sections.length, 0);
    const hasNonRefundableNotice = groups.some((g) =>
        g.sections.some((s) => (s.badges || []).some((b) => /NON-REFUNDABLE/i.test(b)))
    );

    return {
        hasNotes: totalSectionsCount > 0,
        allNotes: allUniqueNotes,
        groups,
        totalSectionsCount,
        hasNonRefundableNotice
    };
};
