import userEvent from '@testing-library/user-event'
import React from 'react'
import { useMetadata } from '../../shared/metadata/use-metadata.js'
import {
    useDataSetId,
    useOrgUnitId,
} from '../../shared/use-context-selection/use-context-selection.js'
import { render } from '../../test-utils/render.jsx'
import CountrySelectorBarItem from './country-selector-bar-item.jsx'
import useUserCountries from './use-user-countries.js'

const mockShowWarning = jest.fn()
const mockSetOrgUnitId = jest.fn()

jest.mock('@dhis2/app-runtime', () => ({
    ...jest.requireActual('@dhis2/app-runtime'),
    useAlert: jest.fn(() => ({ show: mockShowWarning })),
}))

jest.mock('../../shared/metadata/use-metadata.js', () => ({
    useMetadata: jest.fn(),
}))

jest.mock(
    '../../shared/use-context-selection/use-context-selection.js',
    () => ({
        ...jest.requireActual(
            '../../shared/use-context-selection/use-context-selection.js'
        ),
        useDataSetId: jest.fn(),
        useOrgUnitId: jest.fn(),
    })
)

jest.mock('./use-user-countries.js', () => jest.fn())

jest.mock(
    '../org-unit-selector-bar-item/use-select-bar-item-value.js',
    () => () => undefined
)

const kenya = { id: 'kenya', displayName: 'Kenya' }
const angola = { id: 'angola', displayName: 'Angola' }
const nigeria = { id: 'nigeria', displayName: 'Nigeria' }

const metadata = {
    dataSets: {
        tbDataSet: {
            id: 'tbDataSet',
            organisationUnits: ['kenya', 'angola', 'some-district'],
        },
    },
}

const setup = ({ countries, orgUnitId, dataSetId = 'tbDataSet' }) => {
    useMetadata.mockReturnValue({ data: metadata })
    useDataSetId.mockReturnValue([dataSetId])
    useOrgUnitId.mockReturnValue([orgUnitId, mockSetOrgUnitId])
    useUserCountries.mockReturnValue({
        loading: false,
        error: undefined,
        data: countries,
    })

    return render(<CountrySelectorBarItem />)
}

const openSelector = (getByText) =>
    userEvent.click(getByText('Organisation unit'))

describe('<CountrySelectorBarItem />', () => {
    afterEach(() => {
        jest.clearAllMocks()
    })

    it('lists the assigned countries of the user, sorted by name', async () => {
        const { getByText, getByTestId } = setup({
            countries: [nigeria, kenya, angola],
        })

        await openSelector(getByText)

        expect(getByTestId('org-unit-selector-menu').textContent).toBe(
            'AngolaKenya'
        )
    })

    it('selects the country the user clicks', async () => {
        const { getByText } = setup({ countries: [kenya, angola] })

        await openSelector(getByText)
        await userEvent.click(getByText('Kenya'))

        expect(mockSetOrgUnitId).toHaveBeenCalledWith('kenya')
    })

    it('selects the country automatically when only one is assigned', () => {
        setup({ countries: [kenya, nigeria] })

        expect(mockSetOrgUnitId).toHaveBeenCalledWith('kenya')
        expect(mockShowWarning).not.toHaveBeenCalled()
    })

    it('does not select again when the only country is already selected', () => {
        setup({ countries: [kenya], orgUnitId: 'kenya' })

        expect(mockSetOrgUnitId).not.toHaveBeenCalled()
    })

    it('clears a selection that is not one of the countries', () => {
        setup({ countries: [kenya, angola], orgUnitId: 'some-district' })

        expect(mockShowWarning).toHaveBeenCalledTimes(1)
        expect(mockSetOrgUnitId).toHaveBeenCalledWith(undefined)
    })

    it('shows a notice when no country is available', async () => {
        const { getByText } = setup({ countries: [nigeria] })

        await openSelector(getByText)

        expect(getByText('No countries available')).toBeInTheDocument()
        expect(mockSetOrgUnitId).not.toHaveBeenCalled()
    })
})
