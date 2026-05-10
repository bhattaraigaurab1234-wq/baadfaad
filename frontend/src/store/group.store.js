import { create } from 'zustand'
import api from '../services/api'

export const useGroupStore = create((set, get) => ({
  groups: [],
  currentGroup: null,
  expenses: [],
  balances: [],
  loading: false,
  error: null,

  fetchGroups: async () => {
    set({ loading: true })
    try {
      const res = await api.get('/api/groups')
      set({ groups: res.data.groups, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  fetchGroup: async (id) => {
    set({ loading: true })
    try {
      const [gRes, bRes] = await Promise.all([
        api.get(`/api/groups/${id}`),
        api.get(`/api/groups/${id}/balances`)
      ])
      set({
        currentGroup: gRes.data.group,
        expenses: gRes.data.group.expenses || [],
        balances: bRes.data.balances,
        loading: false
      })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  createGroup: async (data) => {
    const res = await api.post('/api/groups', data)
    set(state => ({ groups: [res.data.group, ...state.groups] }))
    return res.data.group
  },

  addExpense: async (groupId, data) => {
    const res = await api.post(`/api/groups/${groupId}/expenses`, data)
    set(state => ({ expenses: [res.data.expense, ...state.expenses] }))
    await get().fetchGroup(groupId)
    return res.data.expense
  },

  addMember: async (groupId, email) => {
    const res = await api.post(`/api/groups/${groupId}/members`, { email })
    await get().fetchGroup(groupId)
    return res.data.member
  }
}))
