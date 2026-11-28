import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
    InputGroup,
    InputGroupInput,
    InputGroupAddon,
} from "@/components/ui/input-group"
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card"
import {
    Field,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import {
    LaptopMinimalCheck,
    Mail,
    CardSim,
    Save,
} from "lucide-react"
import { getSettings, updateSiteSettings } from "@/services/settingsService"

const SiteSetting = () => {
    const queryClient = useQueryClient();

    const { data: settings } = useQuery({
        queryKey: ["settings"],
        queryFn: getSettings,
    });

    const [draft, setDraft] = useState(null)

    const current = settings?.data
    const values = draft ?? {
        site_name: current?.site_name ?? "",
        site_email: current?.site_email ?? "",
        site_contact_number: current?.site_contact_number ?? "",
    }

    const handleChange = (key, value) => {
        setDraft({ ...values, [key]: value })
    }

    const saveMutation = useMutation({
        mutationFn: (payload) => updateSiteSettings(payload),
        onSuccess: (data) => {
            setDraft(null)
            queryClient.invalidateQueries({ queryKey: ["settings"] })
            toast.success(data?.message || "Site settings saved.")
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || "Failed to save site settings.")
        },
    })

    const handleSave = () => {
        saveMutation.mutate({
            site_name: values.site_name.trim(),
            site_email: values.site_email.trim(),
            site_contact_number: values.site_contact_number.trim(),
        })
    }

    return (
        <Card className="flex-1">
            <CardHeader>
                <CardTitle>Site Setting</CardTitle>
            </CardHeader>

            <Separator />

            <CardContent>
                <FieldGroup>
                    <Field>
                        <FieldLabel>Site Name</FieldLabel>
                        <InputGroup>
                            <InputGroupInput
                                id="site-name"
                                type="text"
                                placeholder="Wbeams-SJC"
                                value={values.site_name}
                                onChange={(event) => handleChange("site_name", event.target.value)}
                            />
                            <InputGroupAddon>
                                <LaptopMinimalCheck />
                            </InputGroupAddon>
                        </InputGroup>
                    </Field>

                    <FieldGroup className="grid grid-cols-2">
                        <Field>
                            <FieldLabel>Site Email</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="site-email"
                                    type="email"
                                    placeholder="Wbeams@gmail.com"
                                    value={values.site_email}
                                    onChange={(event) => handleChange("site_email", event.target.value)}
                                />
                                <InputGroupAddon>
                                    <Mail />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>

                        <Field>
                            <FieldLabel>Site Contact Number</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="site-contact-number"
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={11}
                                    placeholder="09123456789"
                                    value={values.site_contact_number}
                                    onChange={(event) =>
                                        handleChange(
                                            "site_contact_number",
                                            event.target.value.replace(/\D/g, "").slice(0, 11)
                                        )
                                    }
                                />
                                <InputGroupAddon>
                                    <CardSim />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    </FieldGroup>
                </FieldGroup>
            </CardContent>

            <CardFooter>
                <Button
                    type="submit"
                    onClick={handleSave}
                    disabled={saveMutation.isPending}
                >
                    <Save className="h-4 w-4" />
                    Save Site Setting
                </Button>
            </CardFooter>
        </Card>
    )
}

export default SiteSetting
