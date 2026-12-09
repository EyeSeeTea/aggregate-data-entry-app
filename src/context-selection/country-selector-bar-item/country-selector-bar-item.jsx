import { useAlert } from '@dhis2/app-runtime'
import i18n from '@dhis2/d2-i18n'
import { CircularLoader, NoticeBox, SelectorBarItem } from '@dhis2/ui'
import PropTypes from 'prop-types'
import React, { useEffect, useMemo, useState } from 'react'
import {
    selectors,
    useMetadata,
    useDataSetId,
    useOrgUnitId,
} from '../../shared/index.js'
import { FiltrableMenuItems } from '../data-set-selector-bar-item/data-set-selector-bar-item.jsx'
import useSelectorBarItemValue from '../org-unit-selector-bar-item/use-select-bar-item-value.js'
import css from './country-selector-bar-item.module.css'
import { getSelectableCountries } from './get-selectable-countries.js'
import useUserCountries from './use-user-countries.js'

const CountrySelectorContent = ({ countries, error, selected, onChange }) => {
    if (error) {
        return (
            <NoticeBox
                className={css.noticeBox}
                error
                title={i18n.t('Could not load the countries')}
            >
                {error.message}
            </NoticeBox>
        )
    }

    if (!countries) {
        return (
            <div className={css.loading}>
                <CircularLoader small />
            </div>
        )
    }

    if (!countries.length) {
        return (
            <NoticeBox
                className={css.noticeBox}
                title={i18n.t('No countries available')}
            >
                {i18n.t(
                    'You do not have access to a country that this data set is assigned to.'
                )}
            </NoticeBox>
        )
    }

    return (
        <FiltrableMenuItems
            options={countries}
            selected={selected}
            onChange={onChange}
            searchText={i18n.t('Search for a country')}
            dataTest="org-unit-selector-menu"
        />
    )
}

CountrySelectorContent.propTypes = {
    onChange: PropTypes.func.isRequired,
    countries: PropTypes.arrayOf(
        PropTypes.shape({
            label: PropTypes.string.isRequired,
            value: PropTypes.string.isRequired,
        })
    ),
    error: PropTypes.object,
    selected: PropTypes.string,
}

export default function CountrySelectorBarItem() {
    const [open, setOpen] = useState(false)
    const { data: metadata } = useMetadata()
    const [dataSetId] = useDataSetId()
    const [orgUnitId, setOrgUnitId] = useOrgUnitId()
    const userCountries = useUserCountries()
    const selectorBarItemValue = useSelectorBarItemValue()
    const { show: showWarningAlert } = useAlert((message) => message, {
        warning: true,
    })

    const assignedOrgUnitIds = (
        dataSetId
            ? selectors.getDataSetById(metadata, dataSetId)
            : selectors.getAllAssignedOrgUnits(metadata)
    )?.organisationUnits

    const countries = useMemo(
        () =>
            userCountries.data && assignedOrgUnitIds
                ? getSelectableCountries({
                      countries: userCountries.data,
                      assignedOrgUnitIds,
                  })
                : undefined,
        [userCountries.data, assignedOrgUnitIds]
    )

    useEffect(() => {
        if (!countries) {
            return
        }

        const isSelectionACountry = countries.some(
            ({ value }) => value === orgUnitId
        )
        if (isSelectionACountry) {
            return
        }

        if (countries.length === 1) {
            setOrgUnitId(countries[0].value)
            return
        }

        if (orgUnitId) {
            showWarningAlert(
                i18n.t(
                    'There was a problem loading the {{objectType}} selection ({{id}}). You might not have access, or the selection might be invalid.',
                    { objectType: 'Organisation Unit', id: orgUnitId }
                )
            )
            setOrgUnitId(undefined)
        }
    }, [countries, orgUnitId, setOrgUnitId, showWarningAlert])

    return (
        <div data-test="org-unit-selector">
            <SelectorBarItem
                label={i18n.t('Organisation unit')}
                value={selectorBarItemValue}
                open={open}
                setOpen={setOpen}
                noValueMessage={i18n.t('Choose a organisation unit')}
                onClearSelectionClick={() => setOrgUnitId(undefined)}
            >
                <CountrySelectorContent
                    countries={countries}
                    error={userCountries.error}
                    selected={orgUnitId}
                    onChange={({ selected }) => {
                        setOrgUnitId(selected)
                        setOpen(false)
                    }}
                />
            </SelectorBarItem>
        </div>
    )
}
