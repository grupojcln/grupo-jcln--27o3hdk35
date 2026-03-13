import { Transaction, Unit, AppUser, Contact, SystemLog } from '@/types'

const CLOUD_DELAY = 400

const INITIAL_UNITS: Unit[] = [
  {
    id: 'unit-7',
    name: 'Grupo JCLN',
    shortName: 'JCLN',
    color: '#f97316',
    logo_url: 'https://img.usecurling.com/i?q=group&shape=fill&color=orange',
    logo_versao: new Date().toISOString(),
    weight: 0,
  },
  {
    id: 'unit-3',
    name: 'Rits Burgueria e Restô',
    shortName: 'Rits',
    color: '#f59e0b',
    logo_url: 'https://img.usecurling.com/i?q=burger&shape=fill&color=orange',
    logo_versao: new Date().toISOString(),
    weight: 0.8,
  },
  {
    id: 'unit-1',
    name: 'Açaí Com Chocolate',
    shortName: 'Açaí',
    color: '#8b5cf6',
    logo_url: 'https://img.usecurling.com/i?q=acai&shape=fill&color=violet',
    logo_versao: new Date().toISOString(),
    weight: 1.5,
  },
  {
    id: 'unit-2',
    name: 'Broiler Forno e Brasa',
    shortName: 'Broiler',
    color: '#ef4444',
    logo_url: 'https://img.usecurling.com/i?q=fire&shape=fill&color=red',
    logo_versao: new Date().toISOString(),
    weight: 1.5,
  },
  {
    id: 'unit-4',
    name: 'Tocantto Restaurante e Café',
    shortName: 'Tocantto',
    color: '#10b981',
    logo_url: 'https://img.usecurling.com/i?q=coffee&shape=fill&color=green',
    logo_versao: new Date().toISOString(),
    weight: 0.6,
  },
  {
    id: 'unit-5',
    name: 'Boteco Broiler',
    shortName: 'Boteco',
    color: '#3b82f6',
    logo_url: 'https://img.usecurling.com/i?q=beer&shape=fill&color=blue',
    logo_versao: new Date().toISOString(),
    weight: 0.6,
  },
  {
    id: 'unit-6',
    name: 'Escritório JCLN',
    shortName: 'Escritório',
    color: '#64748b',
    logo_url: 'https://img.usecurling.com/i?q=office&shape=fill&color=gray',
    logo_versao: new Date().toISOString(),
    weight: 0,
  },
]

const INITIAL_USERS: AppUser[] = [
  {
    id: 'admin-1',
    name: 'Cazuza Neto',
    email: 'cazuzaneto@hotmail.com',
    password: 'C@zuz@8$',
    role: 'Administrador',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'admin-2',
    name: 'Gabriel',
    email: 'gabriel@grupojcln.com',
    password: 'C@zuz@8$',
    role: 'Administrador',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'admin-3',
    name: 'Juliana',
    email: 'juliana@grupojcln.com',
    password: 'C@zuz@8$',
    role: 'Administrador',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
]

class MockCloud {
  private channel = new BroadcastChannel('jcln-cloud-sync')

  constructor() {
    if (!localStorage.getItem('cloud_units')) this.setCloud('units', INITIAL_UNITS)
    if (!localStorage.getItem('cloud_users')) this.setCloud('users', INITIAL_USERS)

    window.addEventListener('online', () => this.syncQueue())
  }

  private getCloud<T>(key: string, defaultValue: T): T {
    try {
      const saved = localStorage.getItem(`cloud_${key}`)
      return saved ? JSON.parse(saved) : defaultValue
    } catch {
      return defaultValue
    }
  }

  private setCloud<T>(key: string, value: T) {
    localStorage.setItem(`cloud_${key}`, JSON.stringify(value))
    this.channel.postMessage({ key })
    window.dispatchEvent(new CustomEvent('cloud-sync-local', { detail: { key } }))
  }

  private getCache<T>(key: string, defaultValue: T): T {
    try {
      const saved = localStorage.getItem(`cache_${key}`)
      return saved ? JSON.parse(saved) : defaultValue
    } catch {
      return defaultValue
    }
  }

  private setCache<T>(key: string, value: T) {
    localStorage.setItem(`cache_${key}`, JSON.stringify(value))
  }

  private getQueue(): { key: string; data: any }[] {
    try {
      const saved = localStorage.getItem('sync_queue')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  }

  private addToQueue(key: string, data: any) {
    const q = this.getQueue()
    q.push({ key, data })
    localStorage.setItem('sync_queue', JSON.stringify(q))
  }

  private clearQueue() {
    localStorage.removeItem('sync_queue')
  }

  async syncQueue() {
    const q = this.getQueue()
    if (q.length === 0) return

    await this.delay(1000)

    const latestState: Record<string, any> = {}
    for (const item of q) {
      latestState[item.key] = item.data
    }

    for (const [key, data] of Object.entries(latestState)) {
      this.setCloud(key, data)
    }

    this.clearQueue()
    window.dispatchEvent(new CustomEvent('sync-completed'))
  }

  subscribe(callback: (key: string) => void) {
    const handleMessage = (e: MessageEvent) => callback(e.data.key)
    const handleLocal = (e: Event) => callback((e as CustomEvent).detail.key)

    this.channel.addEventListener('message', handleMessage)
    window.addEventListener('cloud-sync-local', handleLocal)

    return () => {
      this.channel.removeEventListener('message', handleMessage)
      window.removeEventListener('cloud-sync-local', handleLocal)
    }
  }

  private async delay(ms = CLOUD_DELAY) {
    await new Promise((r) => setTimeout(r, ms))
  }

  private async readData<T>(key: string, defaultVal: T): Promise<T> {
    if (navigator.onLine) {
      await this.delay()
      const data = this.getCloud(key, defaultVal)
      this.setCache(key, data)
      return data
    } else {
      return this.getCache(key, this.getCloud(key, defaultVal))
    }
  }

  private async writeData<T>(key: string, value: T) {
    this.setCache(key, value)

    if (navigator.onLine) {
      await this.delay()
      this.setCloud(key, value)
    } else {
      this.addToQueue(key, value)
      this.channel.postMessage({ key })
      window.dispatchEvent(new CustomEvent('cloud-sync-local', { detail: { key } }))
    }
  }

  async getTransactions() {
    return this.readData<Transaction[]>('transactions', [])
  }
  async setTransactions(txs: Transaction[]) {
    return this.writeData('transactions', txs)
  }

  async getUnits() {
    return this.readData<Unit[]>('units', INITIAL_UNITS)
  }
  async setUnits(units: Unit[]) {
    return this.writeData('units', units)
  }

  async getUsers() {
    return this.readData<AppUser[]>('users', INITIAL_USERS)
  }
  async setUsers(users: AppUser[]) {
    return this.writeData('users', users)
  }

  async getContacts() {
    return this.readData<Contact[]>('contacts', [])
  }
  async setContacts(contacts: Contact[]) {
    return this.writeData('contacts', contacts)
  }

  async getAppLogo() {
    return this.readData<string | null>('appLogo', null)
  }
  async setAppLogo(logo: string | null) {
    return this.writeData('appLogo', logo)
  }

  async getLogs() {
    return this.readData<SystemLog[]>('logs', [])
  }
  async setLogs(logs: SystemLog[]) {
    return this.writeData('logs', logs)
  }
}

export const mockCloud = new MockCloud()
