const psgcCache = new Map();

const loadPsgc = (file) => {
    if (!psgcCache.has(file)) {
        const promise = fetch(`${import.meta.env.BASE_URL}psgc/${file}.json`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to load PSGC ${file} data`);
                }
                return response.json();
            })
            .then((data) => (Array.isArray(data) ? data : []))
            .catch(() => {
                psgcCache.delete(file);
                return [];
            });

        psgcCache.set(file, promise);
    }

    return psgcCache.get(file);
};

const toCodeName = (item) => {
    if (!item || typeof item !== "object") return null;

    const code = typeof item.code === "string" ? item.code : "";
    const name = typeof item.name === "string" ? item.name : "";

    if (!code && !name) return null;

    return { code, name };
};

export const emptyAddress = () => ({
    region: null,
    province: null,
    city_municipality: null,
    barangay: null,
    street: "",
});

export const normalizeAddress = (address) => {
    let parsed = address;

    if (typeof parsed === "string") {
        try {
            parsed = JSON.parse(parsed);
        } catch {
            return emptyAddress();
        }
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return emptyAddress();
    }

    return {
        region: toCodeName(parsed.region),
        province: toCodeName(parsed.province),
        city_municipality: toCodeName(parsed.city_municipality),
        barangay: toCodeName(parsed.barangay),
        street: typeof parsed.street === "string" ? parsed.street : "",
    };
};

export const getRegions = () => loadPsgc("regions");

export const getProvinces = async (regionCode) => {
    const provinces = await loadPsgc("provinces");
    if (!regionCode) return [];

    return provinces.filter((province) => province.regionCode === regionCode);
};

export const getCities = async (provinceCode, regionCode) => {
    const cities = await loadPsgc("cities");

    // NCR (and a few special cities) have no province, so fall back to the region.
    if (provinceCode) {
        return cities.filter((city) => city.provinceCode === provinceCode);
    }

    return cities.filter(
        (city) => !city.provinceCode && (!regionCode || city.regionCode === regionCode)
    );
};

export const getBarangays = async (parentCode) => {
    if (!parentCode) return [];

    const barangays = await loadPsgc("barangays");
    return barangays.filter((barangay) => barangay.parentCode === parentCode);
};

export const formatAddress = (address) => {
    const {
        region,
        province,
        city_municipality: cityMunicipality,
        barangay,
        street,
    } = normalizeAddress(address);

    return [
        street,
        barangay?.name,
        cityMunicipality?.name,
        province?.name,
        region?.name,
    ]
        .map((part) => (typeof part === "string" ? part.trim() : ""))
        .filter(Boolean)
        .join(", ");
};
