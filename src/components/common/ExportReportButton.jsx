import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldLabel,
    FieldTitle,
} from "@/components/ui/field";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { REPORT_TYPES } from "@/lib/reportData";
import { exportReport } from "@/lib/reportExport";

const FORMATS = [
    {
        value: "pdf",
        title: "PDF",
        description: "Portable document",
    },
    {
        value: "excel",
        title: "Excel",
        description: "Spreadsheet workbook",
    },
    {
        value: "word",
        title: "Word",
        description: "Editable document",
    },
];

const PRESETS = [7, 14, 30, 90, 365];

const lastDays = (days) => {
    const to = new Date();
    to.setHours(0, 0, 0, 0);

    const from = new Date(to);
    from.setDate(to.getDate() - (days - 1));

    return { from, to };
};

const dateParam = (date) =>
    [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");

const rangeDays = ({ from, to }) => {
    const startUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    const endUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());

    return Math.max(1, Math.round((endUtc - startUtc) / 86_400_000) + 1);
};

const formatDate = (date) =>
    date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

const rangeLabel = ({ from, to }) =>
    from && to ? `${formatDate(from)} – ${formatDate(to)}` : "Select dates";

/**
 * Export control used by each report analytics tab. The report type is fixed
 * by the tab; the admin chooses the file format and the exact date range.
 */
const ExportReportButton = ({ type }) => {
    const config = REPORT_TYPES[type];
    const [open, setOpen] = useState(false);
    const [format, setFormat] = useState("pdf");
    const [range, setRange] = useState(() => lastDays(7));
    const [isGenerating, setIsGenerating] = useState(false);

    if (!config) return null;

    const hasRange = Boolean(range?.from && range?.to);

    const handleGenerate = async () => {
        if (!hasRange) return;

        setIsGenerating(true);

        try {
            const sections = await config.buildSections({
                from: dateParam(range.from),
                to: dateParam(range.to),
                days: rangeDays(range),
            });

            await exportReport({
                format,
                reportName: config.reportName,
                title: config.title,
                subtitle: config.subtitle,
                sections,
            });

            toast.success(`${config.title} downloaded as ${format.toUpperCase()}.`);
            setOpen(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to generate report."
            );
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Download />
                    Export report
                </Button>
            </DialogTrigger>
            <DialogContent
                className="sm:max-w-3xl"
                onInteractOutside={(event) => {
                    if (
                        event.target instanceof Element &&
                        event.target.closest('[data-slot="popover-content"]')
                    ) {
                        event.preventDefault();
                    }
                }}
            >
                <DialogHeader>
                    <DialogTitle>Generate {config.title.toLowerCase()}</DialogTitle>
                    <DialogDescription>
                        Choose a file format and the exact dates to include. The
                        document contains a summary and the detailed tables
                        shown on this tab.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-5 py-2">
                    <div className="grid gap-2">
                        <FieldLabel>File format</FieldLabel>
                        <RadioGroup
                            value={format}
                            onValueChange={setFormat}
                            className="grid grid-cols-3 gap-2"
                            disabled={isGenerating}
                        >
                            {FORMATS.map((option) => (
                                <FieldLabel
                                    key={option.value}
                                    htmlFor={`${option.value}-format`}
                                >
                                    <Field
                                        orientation="horizontal"
                                        className="items-center justify-between rounded-md border p-3"
                                    >
                                        <FieldContent>
                                            <FieldTitle>{option.title}</FieldTitle>
                                            <FieldDescription>
                                                {option.description}
                                            </FieldDescription>
                                        </FieldContent>
                                        <RadioGroupItem
                                            value={option.value}
                                            id={`${option.value}-format`}
                                        />
                                    </Field>
                                </FieldLabel>
                            ))}
                        </RadioGroup>
                    </div>

                    <div className="grid gap-2">
                        <FieldLabel>Date range</FieldLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start font-normal"
                                    disabled={isGenerating}
                                >
                                    <CalendarDays />
                                    {rangeLabel(range)}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="start" className="w-auto p-0">
                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <div className="flex flex-wrap gap-1 sm:w-32 sm:flex-col">
                                        {PRESETS.map((days) => (
                                            <Button
                                                key={days}
                                                variant="ghost"
                                                size="sm"
                                                className="justify-start"
                                                onClick={() => setRange(lastDays(days))}
                                            >
                                                Last {days} days
                                            </Button>
                                        ))}
                                    </div>
                                    <Calendar
                                        mode="range"
                                        defaultMonth={range?.from}
                                        selected={range}
                                        onSelect={setRange}
                                        numberOfMonths={2}
                                        disabled={{ after: new Date() }}
                                    />
                                </div>
                            </PopoverContent>
                        </Popover>
                        <p className="text-xs text-muted-foreground">
                            Pick a start and end date, or use a preset. Both
                            dates are included in the report.
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="ghost"
                        onClick={() => setOpen(false)}
                        disabled={isGenerating}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleGenerate}
                        disabled={isGenerating || !hasRange}
                    >
                        {isGenerating ? (
                            <>
                                <Spinner />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Download />
                                Generate
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ExportReportButton;
