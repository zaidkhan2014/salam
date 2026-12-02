import { describe, expect, it } from 'vitest'
import {
  defaultDeletedAccountsListUrlState,
  deletedAccountsListStateToApiFilters,
  deletionRangePreset,
  parseDeletedAccountsListSearchParams,
  toDeletedAccountsListSearchParams,
} from '@/pages/deleted-accounts/deletedAccountsListSearchParams'

function roundTrip(initial: ReturnType<typeof defaultDeletedAccountsListUrlState>) {
  return parseDeletedAccountsListSearchParams(toDeletedAccountsListSearchParams(initial))
}

describe('deletedAccountsListSearchParams', () => {
  it('round-trips defaults via empty URLSearchParams', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams())).toEqual(
      defaultDeletedAccountsListUrlState(),
    )
  })

  it('round-trips filters without accountStatus', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      status: 'INTERESTED' as const,
      gender: ['Female'],
      birthYear: '2000',
      minIncomeBandId: 'INC_IN_30_40',
      pool: 'true' as const,
      page: 1,
    }
    expect(roundTrip(state)).toEqual(state)
    expect(toDeletedAccountsListSearchParams(state).get('accountStatus')).toBeNull()
  })

  it('maps to API filters without accountStatus', () => {
    const api = deletedAccountsListStateToApiFilters(
      {
        ...defaultDeletedAccountsListUrlState(),
        gender: ['Male'],
        status: 'CALL_REMAINING',
      },
      20,
    )
    expect(api).not.toHaveProperty('accountStatus')
    expect(api.gender).toEqual(['Male'])
    expect(api.status).toBe('CALL_REMAINING')
  })

  it('round-trips multi-word state/city and trims on parse', () => {
    const midType = {
      ...defaultDeletedAccountsListUrlState(),
      state: ['Uttar '],
      city: ['New '],
    }
    expect(toDeletedAccountsListSearchParams(midType).get('state')).toBe('Uttar ')
    expect(toDeletedAccountsListSearchParams(midType).get('city')).toBe('New ')
    expect(roundTrip(midType)).toEqual({
      ...defaultDeletedAccountsListUrlState(),
      state: ['Uttar'],
      city: ['New'],
    })

    const complete = {
      ...defaultDeletedAccountsListUrlState(),
      state: ['Uttar Pradesh'],
      city: ['New Delhi'],
    }
    expect(roundTrip(complete)).toEqual(complete)
  })

  it('maps state/city arrays to API filters', () => {
    const api = deletedAccountsListStateToApiFilters(
      {
        ...defaultDeletedAccountsListUrlState(),
        state: ['Uttar Pradesh'],
        city: ['New Delhi'],
      },
      20,
    )
    expect(api.state).toEqual(['Uttar Pradesh'])
    expect(api.city).toEqual(['New Delhi'])
  })

  it('round-trips country + countryIso and maps country to API', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      country: 'India',
      countryIso: 'IN',
      state: ['Uttar Pradesh'],
      city: ['Lucknow'],
      maritalStatus: ['Widowed'],
    }
    expect(roundTrip(state)).toEqual(state)
    const api = deletedAccountsListStateToApiFilters(state, 20)
    expect(api.country).toBe('India')
    expect(api).not.toHaveProperty('countryIso')
  })

  it('round-trips profileCreatedFor and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      profileCreatedFor: 'SELF',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).profileCreatedFor).toBe('SELF')
    expect(
      deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).profileCreatedFor,
    ).toBeUndefined()
  })

  it('rejects unknown profileCreatedFor values', () => {
    expect(
      parseDeletedAccountsListSearchParams(new URLSearchParams('profileCreatedFor=Self')).profileCreatedFor,
    ).toBe('')
  })

  it('round-trips bio and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      bio: 'AVAILABLE',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).bio).toBe('AVAILABLE')
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).bio).toBeUndefined()
  })

  it('rejects unknown bio values', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('bio=available')).bio).toBe('')
  })

  it('round-trips platform and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      platform: 'IOS',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).platform).toBe('IOS')
    expect(deletedAccountsListStateToApiFilters({ ...defaultDeletedAccountsListUrlState(), platform: '' }, 20).platform).toBeUndefined()
  })

  it('accepts known platform values and rejects unknown', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=ANDROID')).platform).toBe('ANDROID')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=IOS')).platform).toBe('IOS')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=ios')).platform).toBe('')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=WINDOWS')).platform).toBe('')
  })

  it('round-trips repeated education and profession labels', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      education: ["Bachelor's Degree", 'Doctorate'],
      profession: ['Teacher', 'Nurse'],
    }
    const params = toDeletedAccountsListSearchParams(state)
    expect(params.getAll('education')).toEqual(["Bachelor's Degree", 'Doctorate'])
    expect(params.getAll('profession')).toEqual(['Teacher', 'Nurse'])
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20)).toMatchObject({
      education: ["Bachelor's Degree", 'Doctorate'],
      profession: ['Teacher', 'Nurse'],
    })
    expect(
      deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).education,
    ).toBeUndefined()
  })

  it('keeps only known education/profession labels from URL', () => {
    const parsed = parseDeletedAccountsListSearchParams(
      new URLSearchParams('education=Secondary%20School&education=Nope&profession=Chef&profession=Nope'),
    )
    expect(parsed.education).toEqual(['Secondary School'])
    expect(parsed.profession).toEqual(['Chef'])
  })

  it('deletionRangePreset returns datetime-local start/end', () => {
    const range = deletionRangePreset(7)
    expect(range.start).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    expect(range.end).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  })

  it('round-trips sect and caste labels and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      sect: ['Sunni (Hanafi)'],
      caste: ['Ansari'],
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20)).toMatchObject({
      sect: ['Sunni (Hanafi)'],
      caste: ['Ansari'],
    })
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).sect).toBeUndefined()
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).caste).toBeUndefined()
  })

  it('rejects unknown sect/caste values', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('sect=Nope')).sect).toEqual([])
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('caste=slug-id')).caste).toEqual([])
  })
})
