import { useEffect, useState } from "react";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { getBarangays, getCities, getProvinces, getRegions } from "@/lib/psgc";

const toOption = (item) => ({
    code: item.code,
    name: item.name ?? "",
});

const AddressFields = ({
    value,
    onChange,
    onBlur,
    disabled = false,
    errors = [],
    idPrefix = "address",
}) => {
    const address = value ?? {};
    const regionCode = address.region?.code ?? "";
    const provinceCode = address.province?.code ?? "";
    const cityCode = address.city_municipality?.code ?? "";

    const [regions, setRegions] = useState([]);
    const [provinces, setProvinces] = useState([]);
    const [cities, setCities] = useState([]);
    const [barangays, setBarangays] = useState([]);
    const [provincesKey, setProvincesKey] = useState("");
    const [citiesKey, setCitiesKey] = useState("");
    const [barangaysKey, setBarangaysKey] = useState("");

    useEffect(() => {
        let active = true;
        getRegions().then((items) => {
            if (active) setRegions(items);
        });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!regionCode) return undefined;

        let active = true;
        getProvinces(regionCode).then((items) => {
            if (active) {
                setProvinces(items);
                setProvincesKey(regionCode);
            }
        });

        return () => {
            active = false;
        };
    }, [regionCode]);

    useEffect(() => {
        if (!regionCode) return undefined;

        let active = true;
        const key = `${regionCode}:${provinceCode}`;
        getCities(provinceCode, regionCode).then((items) => {
            if (active) {
                setCities(items);
                setCitiesKey(key);
            }
        });

        return () => {
            active = false;
        };
    }, [provinceCode, regionCode]);

    useEffect(() => {
        if (!cityCode) return undefined;

        let active = true;
        getBarangays(cityCode).then((items) => {
            if (active) {
                setBarangays(items);
                setBarangaysKey(cityCode);
            }
        });

        return () => {
            active = false;
        };
    }, [cityCode]);

    // Only use fetched options that match the current cascade selection.
    const provinceOptions = provincesKey === regionCode ? provinces : [];
    const cityOptions = citiesKey === `${regionCode}:${provinceCode}` ? cities : [];
    const barangayOptions = barangaysKey === cityCode ? barangays : [];

    const update = (patch) => {
        onChange({
            region: address.region ?? null,
            province: address.province ?? null,
            city_municipality: address.city_municipality ?? null,
            barangay: address.barangay ?? null,
            street: address.street ?? "",
            ...patch,
        });
    };

    const handleBlur = () => {
        onBlur?.();
    };

    const fieldErrors = (Array.isArray(errors) ? errors : [])
        .map((error) =>
            typeof error === "string" ? { message: error } : error
        )
        .filter((error) => error?.message);

    const fieldId = (name) => `${idPrefix}-${name}`;
    const noProvinces =
        !!regionCode && provincesKey === regionCode && provinceOptions.length === 0;

    return (
        <FieldGroup className="grid grid-cols-2">
            <Field data-invalid={fieldErrors.length > 0}>
                <FieldLabel htmlFor={fieldId("region")}>Region</FieldLabel>
                <Select
                    value={regionCode}
                    onValueChange={(code) => {
                        const region = regions.find((item) => item.code === code);
                        update({
                            region: region ? toOption(region) : null,
                            province: null,
                            city_municipality: null,
                            barangay: null,
                        });
                    }}
                    disabled={disabled}
                >
                    <SelectTrigger
                        id={fieldId("region")}
                        className="w-full"
                        onBlur={handleBlur}
                    >
                        <SelectValue placeholder="Select Region" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                        <SelectGroup>
                            {regions.map((region) => (
                                <SelectItem key={region.code} value={region.code}>
                                    {region.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Field>

            <Field data-invalid={fieldErrors.length > 0}>
                <FieldLabel htmlFor={fieldId("province")}>Province</FieldLabel>
                <Select
                    value={provinceCode}
                    onValueChange={(code) => {
                        const province = provinceOptions.find((item) => item.code === code);
                        update({
                            province: province ? toOption(province) : null,
                            city_municipality: null,
                            barangay: null,
                        });
                    }}
                    disabled={disabled || !regionCode || noProvinces}
                >
                    <SelectTrigger
                        id={fieldId("province")}
                        className="w-full"
                        onBlur={handleBlur}
                    >
                        <SelectValue
                            placeholder={regionCode ? "Select Province" : "Select a region first"}
                        />
                    </SelectTrigger>
                    <SelectContent position="popper">
                        <SelectGroup>
                            {provinceOptions.map((province) => (
                                <SelectItem key={province.code} value={province.code}>
                                    {province.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                {noProvinces && (
                    <FieldDescription className="text-xs">
                        This region has no provinces. Select a city/municipality directly.
                    </FieldDescription>
                )}
            </Field>

            <Field data-invalid={fieldErrors.length > 0}>
                <FieldLabel htmlFor={fieldId("city")}>
                    City / Municipality
                </FieldLabel>
                <Select
                    value={cityCode}
                    onValueChange={(code) => {
                        const city = cityOptions.find((item) => item.code === code);
                        update({
                            city_municipality: city ? toOption(city) : null,
                            barangay: null,
                        });
                    }}
                    disabled={disabled || !regionCode}
                >
                    <SelectTrigger
                        id={fieldId("city")}
                        className="w-full"
                        onBlur={handleBlur}
                    >
                        <SelectValue placeholder="Select City / Municipality" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                        <SelectGroup>
                            {cityOptions.map((city) => (
                                <SelectItem key={city.code} value={city.code}>
                                    {city.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Field>

            <Field data-invalid={fieldErrors.length > 0}>
                <FieldLabel htmlFor={fieldId("barangay")}>Barangay</FieldLabel>
                <Select
                    value={address.barangay?.code ?? ""}
                    onValueChange={(code) => {
                        const barangay = barangayOptions.find((item) => item.code === code);
                        update({ barangay: barangay ? toOption(barangay) : null });
                    }}
                    disabled={disabled || !cityCode}
                >
                    <SelectTrigger
                        id={fieldId("barangay")}
                        className="w-full"
                        onBlur={handleBlur}
                    >
                        <SelectValue
                            placeholder={cityCode ? "Select Barangay" : "Select a city first"}
                        />
                    </SelectTrigger>
                    <SelectContent position="popper">
                        <SelectGroup>
                            {barangayOptions.map((barangay) => (
                                <SelectItem key={barangay.code} value={barangay.code}>
                                    {barangay.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Field>

            <Field className="col-span-2" data-invalid={fieldErrors.length > 0}>
                <FieldLabel htmlFor={fieldId("street")}>Street Address</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        id={fieldId("street")}
                        type="text"
                        placeholder="Purok 3, Maharlika Highway"
                        value={address.street ?? ""}
                        onBlur={handleBlur}
                        onChange={(event) => update({ street: event.target.value })}
                        disabled={disabled}
                        aria-invalid={fieldErrors.length > 0}
                    />
                </InputGroup>
            </Field>

            <Field className="col-span-2" data-invalid={fieldErrors.length > 0}>
                <FieldError errors={fieldErrors} />
            </Field>
        </FieldGroup>
    );
};

export default AddressFields;
