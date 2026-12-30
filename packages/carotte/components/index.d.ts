// Carotte components. Types are documentation: window.Carotte.<Component>.
import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

type IconName = 'menu' | 'close' | 'chevron-down' | 'chevron-up' | 'chevron-left' | 'chevron-right' | 'info' | 'print' | 'arrow-right' | 'eye' | 'play' | 'expand' | 'reset' | 'pin' | 'filters' | 'check';
/** Leave layout out in the app: the component fits the screen by itself. 'desktop' and 'phone' force one, for canvases and previews. */
type Layout = 'desktop' | 'phone';
type Option = { value: string | number; label: string };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'text'; size?: 'md' | 'sm' | 'lg'; block?: boolean; href?: string; disabled?: boolean; children?: ReactNode;
}
export interface LinkProps { href?: string; children?: ReactNode }
export interface IconButtonProps { icon: IconName; label: string; variant?: 'plain' | 'round'; onClick?: () => void }
export interface ChipProps { selected?: boolean; count?: number; mode?: 'toggle' | 'radio'; onClick?: () => void; children?: ReactNode }
export interface ChipGroupProps { label?: string; mode?: 'toggle' | 'radio'; children?: ReactNode }
export interface SegmentedControlProps { variant?: 'outline' | 'quiet'; label?: string; /** For screen readers only. */ labelHidden?: boolean; options: Array<Option | string | number>; value: string | number; onChange?: (value: string | number) => void }
export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; hint?: string; error?: string; multiline?: boolean; rows?: number; strong?: boolean; width?: number | string; /** A line under the box, read aloud when it appears. Pass '' until then. */ status?: string;
}
export interface SelectProps { label?: string; options: Array<Option | string>; value?: string; placeholder?: string; onChange?: (value: string) => void }
export interface CheckboxProps { label: ReactNode; checked?: boolean; onChange?: (checked: boolean) => void }
export interface RatingScaleProps { legend?: string; min?: number; max?: number; value?: number | null; /** null when the chosen number is pressed again. */ onChange?: (n: number | null) => void; lowLabel?: string; highLabel?: string }

export interface WordmarkProps { size?: 'header' | 'phone' | 'test'; href?: string }
export interface GlobalHeaderProps {
  /** Where the site title goes: "/". */ homeHref?: string;
  layout?: Layout; current?: 'test' | 'results' | 'browse' | 'help'; testsCount?: number;
  menuOpen?: boolean; onMenuToggle?: (open: boolean) => void; /** The four links by id (test, results, browse, help). Their names come from App text unless you give a label. */ links?: Array<{ id: string; label?: string; href: string }>;
}
export interface BreadcrumbProps { items: Array<{ label: string; href?: string }>; layout?: Layout; pinned?: boolean }
export interface SectionNavProps { sections?: Array<{ id: string; label: string }>; current?: string; layout?: Layout; onSelect?: (id: string) => void }
export interface FeedbackBarProps { layout?: Layout; onGiveFeedback?: () => void; expanded?: boolean }

export interface ToastProps { visible?: boolean; inline?: boolean; children?: ReactNode }
export interface InlineMessageProps { kind?: 'error' | 'success' | 'info' | 'warning'; title?: string; children?: ReactNode; action?: { label: string; onClick: () => void } }
export interface FieldErrorProps { id?: string; children?: ReactNode }
export interface ConfirmButtonProps { label: string; armedLabel: string; onConfirm?: () => void; armed?: boolean; onArmedChange?: (armed: boolean) => void; timeout?: number }
export interface FeedbackSheetProps {
  open?: boolean; title?: string; intro?: string; children?: ReactNode; status?: ReactNode; statusKind?: 'error' | 'success';
  canSend?: boolean; sending?: boolean; /** The thank-you. */ sent?: boolean; /** The same small sheet, for answers saved to send later. */ waiting?: boolean;
  /** Adds the privacy lines after the questions. The address of the data statement. */ dataHref?: string;
  /** The close button, Esc and a click on the dimmed page: close and keep the answers. */ onClose?: () => void;
  /** Cancel: clear the answers and close. Falls back to onClose. */ onCancel?: () => void; onSend?: () => void;
  doneTitle?: string; doneText?: string; doneAction?: string; contained?: boolean; height?: number | string;
}

export interface GameHeadProps { round: number; total?: number; hint?: string; layout?: Layout }
export interface GameNoteProps { children?: ReactNode }
/** Gray blocks in the shape of content that is still loading, with a shimmer. */
export interface PlaceholderProps { lines?: number; height?: number | string; label?: string; className?: string }
export interface LensProps { side?: 'A' | 'B'; name: string; field?: string; description?: string; kept?: boolean | number; showDescription?: boolean; layout?: Layout; /** Set by Phoropter: this lens's major is being retired, so it leaves with a sparkle. */ retiring?: boolean; onPick?: (side: 'A' | 'B') => void }
export interface PhoropterProps { a: Omit<LensProps, 'side'>; b: Omit<LensProps, 'side'>; showDescriptions?: boolean; layout?: Layout; /** The name of the major that just won its last round in a row. Pass it only on the render that replaces that major. */ retired?: string; retireAt?: number; round?: number; /** Lines in the note under the question. On phones it makes the lenses smaller. */ noteLines?: 0 | 1 | 2; /** Read aloud after each pick, with {number}, {side} and {major}. */ newMajorText?: string; onPick?: (side: 'A' | 'B') => void }

export interface EyeChartProps { lines?: string[]; label?: string; /** Makes it the page's main heading. */ heading?: boolean }
export interface PageTocProps { title?: string; sections: { id: string; label: string }[]; current?: string; onSelect?: (id: string) => void }
export interface QuestionProps { question: ReactNode; open?: boolean; onToggle?: (open: boolean) => void; children?: ReactNode }
export interface ProseProps { as?: string; children?: ReactNode }
export interface ScreenshotProps { src: string; alt?: string; device?: 'desktop' | 'phone'; width?: number; height?: number; /** The picture for phones. Leave device out and the fitting one shows. */ phone?: { src: string; width?: number; height?: number }; caption?: ReactNode }
export interface CardRowProps { label?: string; prevLabel?: string; nextLabel?: string; startPage?: number; children?: ReactNode }
export interface PickCardProps { image?: string; alt?: string; name: string; href?: string; stat?: string }
export interface PickTestCardProps { number: number; date: string; headline: string; href?: string; onView?: () => void }
export interface TestPromoProps { title: string; text?: string; actionLabel?: string; href?: string; onAction?: () => void; note?: string; bleed?: boolean }
export interface FieldGroupProps { id?: string; title: string; countLabel?: string; majors: Array<{ id?: string; name: string; href?: string; desc?: string; /** false adds the quiet “Under construction” label. */ guide?: boolean }>; moreLabel?: string; onMore?: () => void; layout?: 'desktop' | 'phone'; /** Pass every major, and how many a wide screen shows before “Show all”. */ fold?: number; open?: boolean; onToggle?: (open: boolean) => void }
export interface JumpMenuProps { label?: string; placeholder?: string; options: Array<{ value: string; label: string; count?: number }>; open?: boolean; onOpenChange?: (open: boolean) => void; highlighted?: string; onSelect?: (value: string) => void }
export interface StartCardProps { label?: string; summary: string; open?: boolean; onToggle?: (open: boolean) => void; controls?: string }
export interface TestOptionsProps {
  id?: string; rounds?: number; roundOptions?: Array<Option | number>; onRounds?: (rounds: number) => void;
  fields: Array<{ id: string; label: string; count: number; on?: boolean }>; onField?: (id: string) => void; onPreset?: (preset: 'all' | 'stem' | 'nonstem') => void;
  scope?: string; scopeNote?: string; showDescriptions?: boolean; onShowDescriptions?: (checked: boolean) => void;
}

export type BadgeVariant = 'solid' | 'you' | 'outline' | 'quiet';
export interface BadgeProps { variant?: BadgeVariant; children?: ReactNode }
export interface InfoTipProps { label?: string; open?: boolean; onOpenChange?: (open: boolean) => void; children?: ReactNode }
export interface RxCardProps { title?: string; /** The title's heading level: 1 on Test result, 2 on My results. The headings inside follow it. */ level?: 1 | 2 | 3; meta?: ReactNode[]; handout?: ReactNode; children?: ReactNode }
export interface RxSectionProps { title?: string; first?: boolean; children?: ReactNode }
export interface RxSummaryProps { label?: string; headline: ReactNode; still?: boolean; /** 'scroll': the rim's swell, glints and turning wait for the first scroll (My results). */ ring?: 'view' | 'scroll'; children?: ReactNode }
export interface InterestLetter { letter: string; name: string; gloss: string; detail?: string; stable?: boolean; tossUp?: boolean }
export interface InterestCodeProps { letters: InterestLetter[]; intro?: string; info?: ReactNode; infoOpen?: boolean; onInfoOpenChange?: (open: boolean) => void }
export interface FocusMeterProps { level?: 1 | 2 | 3; children?: ReactNode }
export interface LeanMetersProps { title?: string; rows: Array<{ label: string; value: number; top?: boolean }>; note?: string }
export interface CodeStripProps { title?: string; tests: Array<{ date: string; code: string }>; earlier?: number }
export interface PickListProps { title?: string; note?: string; items: Array<{ name: string; href?: string; detail?: string; /** Words, such as “Picked 5 times”. */ count?: string; /** A number: shows as “5×”, read as “Picked 5 times”. */ times?: number }>; ranked?: boolean }
export interface FieldDotsProps { title?: string; note?: string; rows: Array<{ field: string; picked: number; shown: number; label?: string }>; unpicked?: string }
export interface GuideCardProps { name: string; href?: string; line?: string }
export interface TestCardProps { number: number; date: string; latest?: boolean; headline: string; pickedMost: string; pickedHref?: string; stats: string; code: string; toss?: number[]; /** The test's own page. Makes View results a link. */ href?: string; onView?: () => void }
export interface RecentTestsProps { count?: number; /** Makes Take another test a link. */ takeHref?: string; onTakeAnother?: () => void; startPage?: number; children?: ReactNode }
export interface ExploredMeterProps { title?: string; seen: number; total: number }
export interface HeatmapProps { title?: string; note?: string; tests: Array<string | number>; rows: Array<{ field: string; total: string; cells: Array<{ picked: number; shown: number } | null> }>; onShowAll?: () => void; showAllLabel?: string; expanded?: boolean }
export interface HandoutProps { title?: string; printLabel?: string; onPrint?: () => void; /** The site's address, for the foot of a printed page. */ address?: string }
export interface UnlockPanelProps { testsTaken?: number; needed?: number; /** Makes the button a link. */ href?: string; onTakeAnother?: () => void }
export interface UnlockNoteProps { title?: string; children?: ReactNode; action?: string; href?: string; onAction?: () => void; /** Ring and glints on the button, once, when it appears. Default true. */ celebrate?: boolean }

export interface CiteProps { n: number; onClick?: (n: number) => void }
export interface MajorBannerProps { name: string; lede?: string; /** Values are formatted for you: counts of 1,000+ go compact ("3.7k"), a missing value drops the fact. */ stats?: Array<{ label: string; value: string | number | null }>; photo?: { src?: string; alt?: string; credit?: string; /** The photographer's page. */ creditHref?: string; /** The photo's page on Unsplash. */ photoHref?: string }; layout?: Layout }
export interface PullQuoteProps { quote: string; children?: ReactNode }
export interface VideoFrameProps { /** The address the video's site gives for embedding. Loads only on Play. */ src?: string; still?: string; title?: string; credit?: string; note?: string }
export interface TagCardProps { title?: string; tags: string[] }
export interface SpectrumProps { rows: Array<{ left: string; right: string; /** 1 (all the way left) to 5. */ step?: 1 | 2 | 3 | 4 | 5; /** 0 to 100, for an exact position instead. */ value?: number; note?: string }>; note?: string }
export interface DayTimelineProps { title?: string; note?: string; items: Array<{ time: string; title: string; text: string }>; layout?: 'vertical' | 'horizontal' }
export interface FitBarsProps { rows: Array<{ type: string; step?: 1 | 2 | 3 | 4 | 5; /** 0 to 100, for an exact length instead. */ value?: number; you?: boolean; text?: string }> }
/** Values 0–1 in the order R, I, A, S, E, C. */
export interface InterestMapProps { major: number[]; you?: number[]; majorName?: string; /** The name inside a sentence: “geology”. */ majorInText?: string; yourTypes?: string[]; size?: number; label?: string }
export interface FitListProps { variant?: 'love' | 'twice'; title?: string; items: string[] }
/** One to three figures. They share the full width. */
export interface KeyFiguresProps { figures: Array<{ value: string; cite?: number; label: string }>; note?: string; onCite?: (n: number) => void }
export interface SalaryRangeProps { median: number; low?: number; high?: number; /** Every amount is by the hour. */ hourly?: boolean; /** This figure is above the government's cap. */ over?: 'high' | 'median'; /** The page's text, with {pay}. */ overText?: string; all?: number; max?: number; cite?: number; onCite?: (n: number) => void; big?: boolean; showKey?: boolean }
export interface WhoHiresProps { rows: Array<{ name: string; pct: number }>; cite?: number; onCite?: (n: number) => void }
export interface CareerPath { name: string; image?: string; alt?: string; description?: string; descriptionCite?: number; /** The guide's own line about the job. */ line?: string; lineCite?: number; salary?: SalaryRangeProps; payNote?: string; /** Label, words and, if it has one, its source number. */ facts?: Array<[string, string, number?]>; hires?: WhoHiresProps['rows']; hiresCite?: number }
export interface CareerPathsProps { paths: CareerPath[]; selected?: number; onSelect?: (i: number) => void; onCite?: (n: number) => void }
export interface AIExposureTableProps { rows: Array<{ career: string; growth: string; /** Leave out when there is no rating. */ level?: 1 | 2 | 3 | 4; text?: string }>; notRated?: string; year?: number; cite?: number; /** The source of the growth figures. */ growthCite?: number; onCite?: (n: number) => void }
export interface PathwayStep { when: string; title: string; body?: ReactNode; items?: ReactNode[]; dest?: boolean; destLabel?: string }
export interface PathwayProps { steps: PathwayStep[]; variant?: 'arrow' | 'track' }
export interface StatCalloutProps { value: string; cite?: number; onCite?: (n: number) => void; children?: ReactNode }
export interface ShareBandProps { children?: ReactNode; onCopy?: () => void; onPrint?: () => void; /** “Link copied.”, read aloud when it appears. Pass '' until then. */ status?: string }
export interface GetReadyHeroProps { major: string; answer?: string; answerCite?: number; summary?: string; summaryCite?: number; check?: string; checkCite?: number; traits?: Array<{ title: string; text: string; /** Its number in the source list. */ cite?: number }>; onCite?: (n: number) => void }
export interface QuickFactsProps { items: Array<{ title: string; text: string }> }
export interface ChecklistProps { title?: string; groups: Array<{ tier: string; note?: string; items: Array<{ name: string; kind?: string; why?: string }> }>; checked?: Record<string, boolean>; onToggle?: (name: string, on: boolean) => void; foot?: ReactNode }
export interface School {
  id?: string; name: string; /** Leave out for a plain name. */ href?: string; place: string; grads: number | string;
  /** A rate, “85%”. */ admitted?: string; /** Your words in place of the rate: “Open admission”. */ admission?: string;
  type?: 'public' | 'nonprofit' | 'forprofit'; /** Its place on the 975 by 610 map. Leave out if it isn't on it. */ x?: number; y?: number;
}
export interface MenuProps { value: string; options: Array<{ value: string; label: string }>; onChange?: (value: string) => void }
/** The outlines come from components/us-map.mjs. typeLabels go in order: public, private nonprofit, private for-profit. */
export interface CollegeMapProps { outlines: { nation: string; borders: string; states: Record<string, number[]> }; /** A state to zoom to: “WA”. */ zoom?: string; label: string; typeLabels?: string[]; keyLabel?: string; off?: string }
export interface SchoolListProps {
  schools: School[]; sort?: MenuProps; state?: MenuProps; near?: { on: boolean; onChange?: (on: boolean) => void };
  filters?: Array<{ label: string; options: Array<{ value: string; label: string }>; on: string[]; onChange?: (value: string) => void }>; onClear?: () => void;
  /** How many show before moreLabel is pressed. */ fold?: number; open?: boolean; moreLabel?: string; onMore?: () => void;
  /** In place of the list. */ message?: ReactNode; /** Under the list. */ note?: ReactNode; /** Only read aloud. */ status?: string;
  map?: CollegeMapProps; children?: ReactNode; sortLabel?: string; stateLabel?: string;
}
export interface MapMajor { name: string; /** The name inside a sentence: “geology”. */ inText?: string; field?: string; description?: string; code?: string; math?: string; size?: number; /** Has a finished guide: a dot on the map, and Read the guide instead of See this major. */ guide?: boolean; fit?: boolean; /** How it relates to the major in the middle. */ why?: string[]; href?: string; /** Center only: false when the map is centered away from the guide's own major. */ home?: boolean }
export interface MajorMapProps { center: MapMajor; /** Heading level of the map's title. */ level?: 2 | 3 | 4; inner: MapMajor[]; outer: Array<MapMajor & { parent: number }>; yourCode?: string; selected?: string | null; onSelect?: (name: string | null) => void; /** Start with the legend open. The legend button still toggles it. */ legendOpen?: boolean; /** Phones show the inner ring only. */ layout?: 'desktop' | 'phone'; /** Center the map here. */ onCenter?: (name: string) => void; /** Back to the guide's own major. */ onBack?: () => void; backLabel?: string }
export interface AskPanelProps { major: string; suggestions?: string[]; onAsk?: (question: string) => void; /** An answer is on its way: shows busyText as a pulsing status line. */ busy?: boolean; busyText?: string }
export interface SourceListProps { sources: Array<{ title: string; href: string; org?: string }>; /** Photo credits, after the sources and without numbers. */ credits?: Array<{ credit: string; creditHref?: string; photoHref?: string }>; open?: boolean; onToggle?: (open: boolean) => void }

/** 3,683 → "3.7k": one decimal at most, rounded up, k / M / B; under 1,000 unchanged. */
export declare function compactNumber(n: number): string;
/** A Fast Facts value as shown, or null when there is nothing to show. */
export declare function formatFact(v: string | number | null | undefined): string | null;
/** The words components write on their own, by name. Curly brackets mark what a component fills in. */
export declare const TEXT: Record<string, string | TextEntry>;
/** One text, with an optional version for when {number} is 1. */
export interface TextEntry { text: string; one?: string }
/** Replace the words in TEXT, before the first render: with the whole App text list, or a few by name. */
export declare function setText(words: Array<TextEntry & { id: string }> | Record<string, string | TextEntry>): void;
