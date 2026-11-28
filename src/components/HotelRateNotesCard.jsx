import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { extractRateNotes } from '../utils/rateNotesUtils';

const RATE_NOTES_LOCALES = {
    en: {
        title: "Important Hotel & Rate Notes",
        subtitle: "Check-in instructions, extra fees, and property policies from the hotel.",
        showDetails: "Show Details",
        hideDetails: "Hide Details",
        showAll: "Show all notes",
        showLess: "Show less",
        room: "Room",
        sectionsCount: "sections",
        sectionSingle: "section",
        checkInInstructions: "Check-in Instructions",
        specialInstructions: "Special Check-in Instructions",
        mandatoryFees: "Mandatory Fees",
        optionalFees: "Optional Fees",
        knowBeforeYouGo: "Know Before You Go",
        taxAndFees: "Taxes & Service Fees",
        renovations: "Renovations & Closures",
        policies: "Property Policies",
        importantInfo: "Important Information",
        fees: "Additional Fees",
        general: "Rate Notes"
    },
    tr: {
        title: "Önemli Otel ve Fiyat Notları",
        subtitle: "Otel tarafından iletilen giriş talimatları, ek ücretler ve tesis kuralları.",
        showDetails: "Detayları Göster",
        hideDetails: "Gizle",
        showAll: "Tüm notları göster",
        showLess: "Daha az göster",
        room: "Oda",
        sectionsCount: "bölüm",
        sectionSingle: "bölüm",
        checkInInstructions: "Giriş Talimatları",
        specialInstructions: "Özel Giriş Talimatları",
        mandatoryFees: "Zorunlu Ücretler",
        optionalFees: "İsteğe Bağlı Ek Ücretler",
        knowBeforeYouGo: "Gitmeden Önce Bilmeniz Gerekenler",
        taxAndFees: "Vergi ve Hizmet Bedelleri",
        renovations: "Tadilat ve Kapanış Bilgileri",
        policies: "Tesis Kuralları",
        importantInfo: "Önemli Bilgilendirme",
        fees: "Ek Ücretler",
        general: "Fiyat Notları"
    },
    ar: {
        title: "ملاحظات هامة للفندق والأسعار",
        subtitle: "تعليمات تسجيل الوصول والرسوم الإضافية وسياسات الفندق.",
        showDetails: "عرض التفاصيل",
        hideDetails: "إخفاء",
        showAll: "عرض جميع الملاحظات",
        showLess: "عرض أقل",
        room: "غرفة",
        sectionsCount: "أقسام",
        sectionSingle: "قسم",
        checkInInstructions: "تعليمات تسجيل الوصول",
        specialInstructions: "تعليمات خاصة لتسجيل الوصول",
        mandatoryFees: "رسوم إلزامية",
        optionalFees: "رسوم اختيارية",
        knowBeforeYouGo: "معلومات هامة قبل السفر",
        taxAndFees: "الضرائب ورسوم الخدمة",
        renovations: "التجديدات والإغلاقات",
        policies: "سياسات الفندق",
        importantInfo: "معلومات هامة",
        fees: "رسوم إضافية",
        general: "ملاحظات الأسعار"
    },
    es: {
        title: "Notas Importantes del Hotel y Tarifa",
        subtitle: "Instrucciones de check-in, cargos adicionales y políticas del alojamiento.",
        showDetails: "Mostrar detalles",
        hideDetails: "Ocultar",
        showAll: "Ver todas las notas",
        showLess: "Mostrar menos",
        room: "Habitación",
        sectionsCount: "secciones",
        sectionSingle: "sección",
        checkInInstructions: "Instrucciones de Check-in",
        specialInstructions: "Instrucciones Especiales de Check-in",
        mandatoryFees: "Cargos Obligatorios",
        optionalFees: "Cargos Opcionales",
        knowBeforeYouGo: "Información Importante Antes de Viajar",
        taxAndFees: "Impuestos y Cargos de Servicio",
        renovations: "Renovaciones y Cierres",
        policies: "Políticas del Alojamiento",
        importantInfo: "Información Importante",
        fees: "Cargos Adicionales",
        general: "Notas de Tarifa"
    },
    ru: {
        title: "Важные примечания об отеле и тарифе",
        subtitle: "Правила заселения, дополнительные сборы и условия проживания.",
        showDetails: "Показать детали",
        hideDetails: "Скрыть",
        showAll: "Показать все примечания",
        showLess: "Свернуть",
        room: "Номер",
        sectionsCount: "разд.",
        sectionSingle: "раздел",
        checkInInstructions: "Инструкции по заселению",
        specialInstructions: "Особые инструкции по заселению",
        mandatoryFees: "Обязательные сборы",
        optionalFees: "Дополнительные сборы",
        knowBeforeYouGo: "Важно знать перед поездкой",
        taxAndFees: "Налоги и сервисные сборы",
        renovations: "Ремонт и закрытия",
        policies: "Правила отеля",
        importantInfo: "Важная информация",
        fees: "Дополнительные платежи",
        general: "Примечания к тарифу"
    },
    zh: {
        title: "酒店及房价重要说明",
        subtitle: "酒店提供的入住须知、额外费用及住宿政策。",
        showDetails: "展开详情",
        hideDetails: "收起",
        showAll: "查看全部说明",
        showLess: "收起部分",
        room: "客房",
        sectionsCount: "项",
        sectionSingle: "项",
        checkInInstructions: "入住须知",
        specialInstructions: "特别入住说明",
        mandatoryFees: "必付费用",
        optionalFees: "可选附加费用",
        knowBeforeYouGo: "出行前须知",
        taxAndFees: "税费与服务费",
        renovations: "装修及关闭通知",
        policies: "酒店政策",
        importantInfo: "重要提示",
        fees: "额外费用",
        general: "价格备注"
    },
    ja: {
        title: "ホテル・料金に関する重要事項",
        subtitle: "チェックイン案内、追加料金、宿泊施設のポリシーをご確認ください。",
        showDetails: "詳細を表示",
        hideDetails: "閉じる",
        showAll: "すべての注意事項を表示",
        showLess: "折りたたむ",
        room: "客室",
        sectionsCount: "項目",
        sectionSingle: "項目",
        checkInInstructions: "チェックイン案内",
        specialInstructions: "特別チェックイン案内",
        mandatoryFees: "必須料金",
        optionalFees: "オプション料金",
        knowBeforeYouGo: "ご出発前の注意事項",
        taxAndFees: "税金・サービス料",
        renovations: "改装・休業のお知らせ",
        policies: "宿泊施設ポリシー",
        importantInfo: "重要なお知らせ",
        fees: "追加料金",
        general: "料金メモ"
    },
    fa: {
        title: "نکات مهم هتل و نرخ",
        subtitle: "دستورالعمل پذیرش، هزینه‌های جانبی و قوانین اقامتگاه.",
        showDetails: "نمایش جزئیات",
        hideDetails: "پنهان کردن",
        showAll: "مشاهده همه نکات",
        showLess: "نمایش کمتر",
        room: "اتاق",
        sectionsCount: "بخش",
        sectionSingle: "بخش",
        checkInInstructions: "دستورالعمل پذیرش",
        specialInstructions: "دستورالعمل ویژه پذیرش",
        mandatoryFees: "هزینه‌های اجباری",
        optionalFees: "هزینه‌های اختیاری",
        knowBeforeYouGo: "پیش از سفر بدانید",
        taxAndFees: "مالیات و هزینه‌های خدمات",
        renovations: "بازسازی و تعطیلی‌ها",
        policies: "قوانین اقامتگاه",
        importantInfo: "اطلاعات مهم",
        fees: "هزینه‌های اضافی",
        general: "یادداشت‌های نرخ"
    },
    fr: {
        title: "Informations Importantes de l'Hôtel et du Tarif",
        subtitle: "Instructions d'arrivée, frais supplémentaires et conditions de l'établissement.",
        showDetails: "Afficher les détails",
        hideDetails: "Masquer",
        showAll: "Voir toutes les notes",
        showLess: "Afficher moins",
        room: "Chambre",
        sectionsCount: "sections",
        sectionSingle: "section",
        checkInInstructions: "Instructions d'enregistrement",
        specialInstructions: "Instructions spéciales d'arrivée",
        mandatoryFees: "Frais obligatoires",
        optionalFees: "Frais facultatifs",
        knowBeforeYouGo: "À savoir avant de partir",
        taxAndFees: "Taxes et frais de service",
        renovations: "Rénovations et fermetures",
        policies: "Conditions de l'établissement",
        importantInfo: "Informations importantes",
        fees: "Frais supplémentaires",
        general: "Notes tarifaires"
    },
    it: {
        title: "Note Importanti su Hotel e Tariffa",
        subtitle: "Istruzioni per il check-in, costi aggiuntivi e regolamenti della struttura.",
        showDetails: "Mostra dettagli",
        hideDetails: "Nascondi",
        showAll: "Mostra tutte le note",
        showLess: "Mostra meno",
        room: "Camera",
        sectionsCount: "sezioni",
        sectionSingle: "sezione",
        checkInInstructions: "Istruzioni per il Check-in",
        specialInstructions: "Istruzioni Speciali di Check-in",
        mandatoryFees: "Costi Obbligatori",
        optionalFees: "Costi Facoltativi",
        knowBeforeYouGo: "Da sapere prima di partire",
        taxAndFees: "Tasse e Costi di Servizio",
        renovations: "Ristrutturazioni e Chiusure",
        policies: "Regolamento della Struttura",
        importantInfo: "Informazioni Importanti",
        fees: "Costi Aggiuntivi",
        general: "Note Tariffarie"
    },
    el: {
        title: "Σημαντικές Σημειώσεις Ξενοδοχείου & Τιμής",
        subtitle: "Οδηγίες check-in, επιπλέον χρεώσεις και πολιτικές καταλύματος.",
        showDetails: "Εμφάνιση λεπτομερειών",
        hideDetails: "Απόκρυψη",
        showAll: "Εμφάνιση όλων",
        showLess: "Εμφάνιση λιγότερων",
        room: "Δωμάτιο",
        sectionsCount: "ενότητες",
        sectionSingle: "ενότητα",
        checkInInstructions: "Οδηγίες Check-in",
        specialInstructions: "Ειδικές Οδηγίες Check-in",
        mandatoryFees: "Υποχρεωτικές Χρεώσεις",
        optionalFees: "Προαιρετικές Χρεώσεις",
        knowBeforeYouGo: "Χρήσιμες Πληροφορίες",
        taxAndFees: "Φόροι & Τέλη Εξυπηρέτησης",
        renovations: "Ανακαινίσεις & Κλεισίματα",
        policies: "Πολιτικές Καταλύματος",
        importantInfo: "Σημαντικές Πληροφορίες",
        fees: "Επιπλέον Χρεώσεις",
        general: "Σημειώσεις Τιμής"
    },
    pt: {
        title: "Notas Importantes do Hotel e da Tarifa",
        subtitle: "Instruções de check-in, taxas extras e políticas da propriedade.",
        showDetails: "Ver detalhes",
        hideDetails: "Ocultar",
        showAll: "Ver todas as notas",
        showLess: "Ver menos",
        room: "Quarto",
        sectionsCount: "seções",
        sectionSingle: "seção",
        checkInInstructions: "Instruções de Check-in",
        specialInstructions: "Instruções Especiais de Check-in",
        mandatoryFees: "Taxas Obrigatórias",
        optionalFees: "Taxas Opcionais",
        knowBeforeYouGo: "Saiba Antes de Viajar",
        taxAndFees: "Impostos e Taxas de Serviço",
        renovations: "Reformas e Fechamentos",
        policies: "Políticas da Propriedade",
        importantInfo: "Informações Importantes",
        fees: "Taxas Adicionais",
        general: "Notas de Tarifa"
    }
};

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

export const getRateNoteSectionLabel = (section, lang = 'tr', { compact = false } = {}) => {
    const baseLang = (lang || 'tr').split('-')[0].toLowerCase();
    const dict = RATE_NOTES_LOCALES[baseLang] || RATE_NOTES_LOCALES.en;
    if (!compact && section.keepRawHeading && section.rawHeading) {
        return section.rawHeading;
    }
    return dict[section.key] || section.rawHeading || dict.general;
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
