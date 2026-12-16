import type { CompanyModuleKey } from '~/utils/companyModules'

export interface Company {
  id: string
  name: string
  role: 'owner' | 'admin' | 'manager' | 'viewer'
  services: CompanyModuleKey[]
}

export interface SessionUser {
  name: string
  email: string
}
