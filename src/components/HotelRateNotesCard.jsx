import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
    extractRateNotes,
    getRateNoteSectionLabel,
    RATE_NOTES_LOCALES
} from '../utils/rateNotesUtils';

const TONE_STYLES = {
    blue: {
        iconBg: 'bg-blue-50 dark:bg-blue-950/50 text-[#0b57d0] dark:text-blue-400',
        dot: 'bg-[#0b57d0] dark:bg-blue-400',
        sectionBg: 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/70'
    },
    indigo: {
        iconBg: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
        dot: 'bg-indigo-500 dark:bg-indigo-400',
        sectionBg: 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-100/80 dark:border-indigo-900/40'
    },
    amber: {
        iconBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400',
        dot: 'bg-amber-500 dark:bg-amber-400',
        sectionBg: 'bg-amber-50/45 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-900/40'
    },
    rose: {
        iconBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400',
        dot: 'bg-rose-500 dark:bg-rose-400',
        sectionBg: 'bg-rose-50/45 dark:bg-rose-950/20 border-rose-200/70 dark:border-rose-900/40'
    },
    emerald: {
        iconBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400',
        dot: 'bg-emerald-500 dark:bg-emerald-400',
        sectionBg: 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40'
    },
    slate: {
        iconBg: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
        dot: 'bg-slate-400 dark:bg-slate-500',
        sectionBg: 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/70'
    }
};

/**
 * Displays structured hotel & rate notes from check-rates response.
 * Supports both Guests checkout (rounded-3xl) and Payment checkout (rounded-xl) visual styles.
 */
const HotelRateNotesCard = ({
    id = 'hotel-rate-notes',
    checkRatesData = null,
    selectedRooms = [],
    hotel = null,
    lang = 'tr',
    variant = 'guests', // 'guests' | 'payment'
    defaultExpanded = true,
    forceExpandedSignal = 0
}) => {
    const baseLang = (lang || localStorage.getItem('i18nextLng') || localStorage.getItem('language') || 'tr')
        .split('-')[0]
        .toLowerCase();
    const loc = RATE_NOTES_LOCALES[baseLang] || RATE_NOTES_LOCALES.en;

    const extracted = useMemo(
        () => extractRateNotes({ checkRatesData, selectedRooms, hotel }),
        [checkRatesData, selectedRooms, hotel]
    );

    const [isExpanded, setIsExpanded] = useState(defaultExpanded);
    const [showAllSections, setShowAllSections] = useState(true);
    const [isHighlighted, setIsHighlighted] = useState(false);

    React.useEffect(() => {
        if (forceExpandedSignal > 0) {
            setIsExpanded(true);
            setShowAllSections(true);
            setIsHighlighted(true);
            const timer = setTimeout(() => setIsHighlighted(false), 1800);
            return () => clearTimeout(timer);
        }
    }, [forceExpandedSignal]);

    if (!extracted.hasNotes) {
        return null;
    }

    const isPayment = variant === 'payment';
    const cardRadius = isPayment ? 'rounded-xl' : 'rounded-3xl';
    const cardBorder = isPayment
        ? 'border-[#dadce0] dark:border-slate-700'
        : 'border-slate-200/90 dark:border-slate-800';
    const sectionRadius = isPayment ? 'rounded-xl' : 'rounded-2xl';

    const flatSectionCount = extracted.totalSectionsCount;
    const shouldOfferTruncate = flatSectionCount > 3 && !showAllSections;

    return (
        <section
            id={id}
            lang={baseLang}
            className={`bg-white dark:bg-[#202124] ${cardRadius} border ${
                isHighlighted
                    ? 'border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/30'
                    : cardBorder
            } shadow-xs overflow-hidden transition-all duration-300`}
        >
            {/* Header */}
            <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                aria-expanded={isExpanded}
                className={`w-full text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isPayment
                        ? 'px-4 sm:px-5 py-3.5 bg-[#fef7e0]/65 dark:bg-amber-950/25 hover:bg-[#fef7e0] dark:hover:bg-amber-950/35'
                        : 'px-5 sm:px-6 py-4 bg-amber-50/55 dark:bg-amber-950/20 hover:bg-amber-50/90 dark:hover:bg-amber-950/30'
                } ${isExpanded ? 'border-b border-amber-200/60 dark:border-amber-900/40' : ''}`}
            >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="size-9 rounded-xl bg-amber-100/90 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]">info</span>
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-2">
                            <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug">
                                {loc.title}
                            </h3>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100/90 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                {flatSectionCount} {flatSectionCount === 1 ? loc.sectionSingle : loc.sectionsCount}
                            </span>
                            {extracted.hasNonRefundableNotice && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60">
                                    <span className="material-symbols-outlined text-[12px]">block</span>
                                    NON-REFUNDABLE
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            {loc.subtitle}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="hidden sm:inline">
                        {isExpanded ? loc.hideDetails : loc.showDetails}
                    </span>
                    <span
                        className={`material-symbols-outlined text-[20px] transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                        }`}
                    >
                        expand_more
                    </span>
                </div>
            </button>

            {/* Body */}
            {isExpanded && (
                <div className={`${isPayment ? 'p-4 sm:p-5' : 'p-5 sm:p-6'} space-y-4`}>
                    {extracted.groups.map((group, gIdx) => {
                        const visibleSections = shouldOfferTruncate
                            ? group.sections.slice(0, 2)
                            : group.sections;

                        return (
                            <div key={gIdx} className="space-y-3">
                                {group.roomIndex !== null && (
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#0b57d0] dark:text-blue-300 text-xs font-semibold">
                                            <span className="material-symbols-outlined text-[14px]">bed</span>
                                            {loc.room} {group.roomIndex + 1}
                                            {group.roomName ? ` • ${group.roomName}` : ''}
                                        </span>
                                    </div>
                                )}

                                <div className="space-y-3">
                                    {visibleSections.map((section, sIdx) => {
                                        const tone = TONE_STYLES[section.tone] || TONE_STYLES.slate;
                                        const heading = getRateNoteSectionLabel(section, baseLang);
                                        const showHeading = section.rawHeading || extracted.totalSectionsCount > 1;

                                        return (
                                            <div
                                                key={sIdx}
                                                className={`${sectionRadius} border ${tone.sectionBg} p-3.5 sm:p-4 space-y-2.5`}
                                            >
                                                {showHeading && (
                                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className={`size-6 rounded-lg flex items-center justify-center shrink-0 ${tone.iconBg}`}
                                                            >
                                                                <span className="material-symbols-outlined text-[15px]">
                                                                    {section.icon || 'info'}
                                                                </span>
                                                            </span>
                                                            <h4 className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                                                                {heading}
                                                            </h4>
                                                        </div>

                                                        {section.badges && section.badges.length > 0 && (
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                {section.badges.map((badge, bIdx) => (
                                                                    <span
                                                                        key={bIdx}
                                                                        className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70"
                                                                    >
                                                                        {badge}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {section.type === 'html' ? (
                                                    <div
                                                        className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 html-content break-words"
                                                        dangerouslySetInnerHTML={{
                                                            __html: DOMPurify.sanitize(section.html)
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="space-y-2">
                                                        {section.items && section.items.length > 0 && (
                                                            <ul className="space-y-1.5">
                                                                {section.items.map((item, iIdx) => (
                                                                    <li
                                                                        key={iIdx}
                                                                        className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300"
                                                                    >
                                                                        <span
                                                                            className={`size-1.5 rounded-full shrink-0 mt-[7px] ${tone.dot}`}
                                                                        />
                                                                        <span className="break-words">{item}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}

                                                        {section.paragraphs && section.paragraphs.length > 0 && (
                                                            <div className="space-y-1.5">
                                                                {section.paragraphs.map((para, pIdx) => (
                                                                    <p
                                                                        key={pIdx}
                                                                        className="text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 break-words"
                                                                    >
                                                                        {para}
                                                                    </p>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {section.footnote && (
                                                            <p className="text-[11px] italic text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 leading-relaxed">
                                                                {section.footnote}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    {flatSectionCount > 3 && (
                        <div className="flex justify-end pt-1">
                            <button
                                type="button"
                                onClick={() => setShowAllSections((prev) => !prev)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b57d0] dark:text-blue-400 hover:underline cursor-pointer"
                            >
                                <span>{showAllSections ? loc.showLess : loc.showAll}</span>
                                <span className="material-symbols-outlined text-[16px]">
                                    {showAllSections ? 'expand_less' : 'expand_more'}
                                </span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};

export default HotelRateNotesCard;
