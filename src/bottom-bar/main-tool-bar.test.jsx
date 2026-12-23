import React from 'react'
import { useDataValueSet } from '../shared/use-data-value-set/use-data-value-set.js'
import { render } from '../test-utils/render.jsx'
import MainToolBar from './main-tool-bar.jsx'

jest.mock('../shared/use-data-value-set/use-data-value-set.js', () => ({
    ...jest.requireActual('../shared/use-data-value-set/use-data-value-set.js'),
    useDataValueSet: jest.fn(),
}))

const renderWithCompleteStatus = (completeStatus) => {
    useDataValueSet.mockImplementation(() => ({ data: { completeStatus } }))
    return render(<MainToolBar />)
}

describe('<MainToolBar />', () => {
    afterEach(() => {
        jest.clearAllMocks()
    })

    it('does not show the complete button for an incomplete form', () => {
        const { getByText, queryByText } = renderWithCompleteStatus({
            complete: false,
        })

        expect(getByText('Run validation')).toBeInTheDocument()
        expect(queryByText('Mark complete')).not.toBeInTheDocument()
        expect(queryByText('Mark incomplete')).not.toBeInTheDocument()
    })

    it('does not show the incomplete button for a completed form', () => {
        const { getByText, queryByText } = renderWithCompleteStatus({
            complete: true,
            lastUpdatedBy: 'admin',
        })

        expect(getByText('Run validation')).toBeInTheDocument()
        expect(queryByText('Mark complete')).not.toBeInTheDocument()
        expect(queryByText('Mark incomplete')).not.toBeInTheDocument()
    })

    it('does not show who last completed the form', () => {
        const { getByText, queryByText } = renderWithCompleteStatus({
            complete: true,
            lastUpdated: '2026-12-01T10:00:00.000',
            lastUpdatedBy: 'admin',
        })

        expect(getByText('Run validation')).toBeInTheDocument()
        expect(queryByText(/completed/i)).not.toBeInTheDocument()
    })
})
