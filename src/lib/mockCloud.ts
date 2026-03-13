import { Transaction, Unit, AppUser, Contact, SystemLog } from '@/types'

const CLOUD_DELAY = 200

const INITIAL_UNITS: Unit[] = [
  {
    id: 'unit-3',
    name: 'Rits Burgueria e Restô',
    shortName: 'Rits',
    color: '#f59e0b',
    logo: 'https://img.usecurling.com/i?q=burger&shape=fill&color=orange',
  },
  {
    id: 'unit-1',
    name: 'Açaí Com Chocolate',
    shortName: 'Açaí',
    color: '#8b5cf6',
    logo: 'https://img.usecurling.com/i?q=acai&shape=fill&color=violet',
  },
  {
    id: 'unit-2',
    name: 'Broiler Forno e Brasa',
    shortName: 'Broiler',
    color: '#ef4444',
    logo: 'https://img.usecurling.com/i?q=fire&shape=fill&color=red',
  },
  {
    id: 'unit-4',
    name: 'Tocantto Restaurante e Café',
    shortName: 'Tocantto',
    color: '#10b981',
    logo: 'https://img.usecurling.com/i?q=coffee&shape=fill&color=green',
  },
  {
    id: 'unit-5',
    name: 'Boteco Broiler',
    shortName: 'Boteco',
    color: '#3b82f6',
    logo: 'https://img.usecurling.com/i?q=beer&shape=fill&color=blue',
  },
  {
    id: 'unit-6',
    name: 'Escritório JCLN',
    shortName: 'Escritório',
    color: '#64748b',
    logo: 'https://img.usecurling.com/i?q=office&shape=fill&color=gray',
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
]

class MockCloud {
  private channel = new BroadcastChannel('jcln-cloud-sync')

  constructor() {
    if (!localStorage.getItem('cloud_units')) this.set('units', INITIAL_UNITS, false)
    if (!localStorage.getItem('cloud_users')) this.set('users', INITIAL_USERS, false)
  }

  private get<T>(key: string, defaultValue: T): T {
    try {
      const saved = localStorage.getItem(`cloud_${key}`)
      return saved ? JSON.parse(saved) : defaultValue
    } catch {
      return defaultValue
    }
  }

  private set<T>(key: string, value: T, notify = true) {
    localStorage.setItem(`cloud_${key}`, JSON.stringify(value))
    if (notify) {
      this.channel.postMessage({ key })
      window.dispatchEvent(new CustomEvent('cloud-sync-local', { detail: { key } }))
    }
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

  private async delay() {
    await new Promise((r) => setTimeout(r, CLOUD_DELAY))
  }

  async getTransactions() {
    await this.delay()
    return this.get<Transaction[]>('transactions', [])
  }
  async setTransactions(txs: Transaction[]) {
    await this.delay()
    this.set('transactions', txs)
  }

  async getUnits() {
    await this.delay()
    return this.get<Unit[]>('units', INITIAL_UNITS)
  }
  async setUnits(units: Unit[]) {
    await this.delay()
    this.set('units', units)
  }

  async getUsers() {
    await this.delay()
    return this.get<AppUser[]>('users', INITIAL_USERS)
  }
  async setUsers(users: AppUser[]) {
    await this.delay()
    this.set('users', users)
  }

  async getContacts() {
    await this.delay()
    return this.get<Contact[]>('contacts', [])
  }
  async setContacts(contacts: Contact[]) {
    await this.delay()
    this.set('contacts', contacts)
  }

  async getAppLogo() {
    await this.delay()
    return this.get<string | null>('appLogo', null)
  }
  async setAppLogo(logo: string | null) {
    await this.delay()
    this.set('appLogo', logo)
  }

  async getLogs() {
    await this.delay()
    return this.get<SystemLog[]>('logs', [])
  }
  async setLogs(logs: SystemLog[]) {
    await this.delay()
    this.set('logs', logs)
  }
}

export const mockCloud = new MockCloud()
