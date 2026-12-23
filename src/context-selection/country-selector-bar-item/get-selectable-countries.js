const toOption = ({ id, displayName }) => ({ value: id, label: displayName })

const byLabel = (left, right) => left.label.localeCompare(right.label)

/**
 * Returns the countries the data set is assigned to, as sorted menu options.
 * A country can come back once per user root (overlapping roots),
 * so the options are deduplicated by id.
 */
export const getSelectableCountries = ({ countries, assignedOrgUnitIds }) => {
    const assignedIds = new Set(assignedOrgUnitIds)
    const assignedCountriesById = new Map(
        countries
            .filter(({ id }) => assignedIds.has(id))
            .map((country) => [country.id, country])
    )

    return [...assignedCountriesById.values()].map(toOption).sort(byLabel)
}
