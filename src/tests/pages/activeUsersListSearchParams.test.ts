import { describe, expect, it } from 'vitest'
import {
  activeUsersListStateToApiFilters,
  defaultActiveUsersListUrlState,
  parseActiveUsersListSearchParams,
  toActiveUsersListSearchParams,
} from '@/pages/active-users/activeUsersListSearchParams'

function roundTrip(state: ReturnType<typeof defaultActiveUsersListUrlState>) {
  return parseActiveUsersListSearchParams(toActiveUsersListSearchParams(state))
}

describe('activeUsersListSearchParams interestReceived', () => {
  it('round-trips interestReceived and maps to API; omits Any', () => {
    const state = {
      ...defaultActiveUsersListUrlState(),
      interestReceived: 'RECEIVED',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(activeUsersListStateToApiFilters(state, 20).interestReceived).toBe('RECEIVED')
    expect(
      activeUsersListStateToApiFilters(
        { ...defaultActiveUsersListUrlState(), interestReceived: '' },
        20,
      ).interestReceived,
    ).toBeUndefined()
  })

  it('accepts known interestReceived values and rejects unknown', () => {
    expect(
      parseActiveUsersListSearchParams(new URLSearchParams('interestReceived=NONE')).interestReceived,
    ).toBe('NONE')
    expect(
      parseActiveUsersListSearchParams(new URLSearchParams('interestReceived=none')).interestReceived,
    ).toBe('')
    expect(
      parseActiveUsersListSearchParams(new URLSearchParams('interestReceived=MAYBE')).interestReceived,
    ).toBe('')
  })
})
