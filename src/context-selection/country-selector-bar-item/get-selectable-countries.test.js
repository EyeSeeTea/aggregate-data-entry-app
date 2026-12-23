import { getSelectableCountries } from './get-selectable-countries.js'

const kenya = { id: 'kenya', displayName: 'Kenya' }
const angola = { id: 'angola', displayName: 'Angola' }
const nigeria = { id: 'nigeria', displayName: 'Nigeria' }

describe('getSelectableCountries', () => {
    it('keeps only the countries the data set is assigned to', () => {
        const result = getSelectableCountries({
            countries: [kenya, angola, nigeria],
            assignedOrgUnitIds: ['kenya', 'nigeria', 'some-district'],
        })

        expect(result).toEqual([
            { value: 'kenya', label: 'Kenya' },
            { value: 'nigeria', label: 'Nigeria' },
        ])
    })

    it('sorts the countries by name', () => {
        const result = getSelectableCountries({
            countries: [nigeria, kenya, angola],
            assignedOrgUnitIds: ['angola', 'kenya', 'nigeria'],
        })

        expect(result.map(({ label }) => label)).toEqual([
            'Angola',
            'Kenya',
            'Nigeria',
        ])
    })

    it('returns each country once when user roots overlap', () => {
        const result = getSelectableCountries({
            countries: [kenya, kenya, angola],
            assignedOrgUnitIds: ['angola', 'kenya'],
        })

        expect(result).toEqual([
            { value: 'angola', label: 'Angola' },
            { value: 'kenya', label: 'Kenya' },
        ])
    })

    it('returns no countries when none is assigned', () => {
        expect(
            getSelectableCountries({
                countries: [kenya, angola],
                assignedOrgUnitIds: ['some-district'],
            })
        ).toEqual([])
    })

    it('returns no countries when the user has none', () => {
        expect(
            getSelectableCountries({
                countries: [],
                assignedOrgUnitIds: ['kenya'],
            })
        ).toEqual([])
    })
})
