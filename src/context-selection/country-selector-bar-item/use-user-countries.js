import { useQueries } from '@tanstack/react-query'
import useUserOrgUnits from '../org-unit-selector-bar-item/use-user-org-units.js'

// WIDP hierarchy: global (1) > WHO region (2) > country (3) > subnational
const COUNTRY_LEVEL = 3

/**
 * Fetches the country-level org units inside each of the user's
 * data capture org units.
 */
export default function useUserCountries() {
    const userOrgUnits = useUserOrgUnits()
    const rootIds = userOrgUnits.data ?? []

    const queries = useQueries({
        queries: rootIds.map((rootId) => ({
            queryKey: [
                'organisationUnits',
                {
                    params: {
                        fields: ['id', 'displayName'],
                        filter: [
                            `level:eq:${COUNTRY_LEVEL}`,
                            `path:like:${rootId}`,
                        ],
                        paging: false,
                    },
                },
            ],
        })),
    })

    const loading =
        userOrgUnits.loading || queries.some(({ isLoading }) => isLoading)
    const error =
        userOrgUnits.error ?? queries.find(({ error }) => error)?.error

    if (loading || error) {
        return { loading, error, data: undefined }
    }

    return {
        loading,
        error,
        data: queries.flatMap(({ data }) => data.organisationUnits),
    }
}
