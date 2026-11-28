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
import { Timer, Ban, Save } from "lucide-react"
import { getSettings, updateSessionSettings } from "@/services/settingsService"

const SessionSetting = () => {
    const queryClient = useQueryClient();

    const { data: settings } = useQuery({
        queryKey: ["settings"],
        queryFn: getSettings,
    });

    const [draft, setDraft] = useState(null)

    const current = settings?.data
    const values = draft ?? {
        session_timeout: current?.session_timeout != null ? String(current.session_timeout) : "",
        max_login_attempts: current?.max_login_attempts != null ? String(current.max_login_attempts) : "",
    }

    const handleChange = (key, value) => {
        setDraft({ ...values, [key]: value })
    }

    const saveMutation = useMutation({
        mutationFn: (payload) => updateSessionSettings(payload),
        onSuccess: (data) => {
            setDraft(null)
            queryClient.invalidateQueries({ queryKey: ["settings"] })
            toast.success(data?.message || "Session settings saved.")
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || "Failed to save session settings.")
        },
    })

    const handleSave = () => {
        saveMutation.mutate({
            session_timeout: Number(values.session_timeout),
            max_login_attempts: Number(values.max_login_attempts),
        })
    }

    return (
        <Card className="flex-1">
            <CardHeader>
                <CardTitle>Session Security Setting</CardTitle>
            </CardHeader>

            <Separator />

            <CardContent>
                <FieldGroup>
                    <FieldGroup className="grid grid-cols-2">
                        <Field>
                            <FieldLabel>Session Timeout</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="session-timeout"
                                    type="number"
                                    value={values.session_timeout}
                                    onChange={(event) => handleChange("session_timeout", event.target.value)}
                                />
                                <InputGroupAddon>
                                    <Timer />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>

                        <Field>
                            <FieldLabel>Max Login Attempt</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="max-login-attempt"
                                    type="number"
                                    value={values.max_login_attempts}
                                    onChange={(event) => handleChange("max_login_attempts", event.target.value)}
                                />
                                <InputGroupAddon>
                                    <Ban />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    </FieldGroup>

                    <FieldGroup className="grid grid-cols-2">
                        <Field>
                            <FieldLabel>Current Session Timeout</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="current-session-timeout"
                                    type="number"
                                    readOnly
                                    value={current?.session_timeout ?? ""}
                                />
                            </InputGroup>
                        </Field>

                        <Field>
                            <FieldLabel>Current Max Login Attempt</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    id="current-max-login-attempt"
                                    type="number"
                                    readOnly
                                    value={current?.max_login_attempts ?? ""}
                                />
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
                    Save Session Setting
                </Button>
            </CardFooter>
        </Card>
    )
}

export default SessionSetting
