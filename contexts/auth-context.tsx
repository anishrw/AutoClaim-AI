"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
interface Vehicle {
  id: string
  make: string
  model: string
  year: string
  mileage: string
  vin?: string
  isDefault: boolean
}

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  avatar: string
  vehicles: Vehicle[]
}

interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  addVehicle: (vehicle: Omit<Vehicle, "id" | "isDefault">) => void
  updateVehicle: (vehicleId: string, vehicleData: Partial<Vehicle>) => void
  deleteVehicle: (vehicleId: string) => void
  setDefaultVehicle: (vehicleId: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // a broken cache shouldn’t block the guest planner
  useEffect(() => {
    try {
      const saved = localStorage.getItem("autoclaim_user")
      if (!saved) return
      const cached = JSON.parse(saved)
      if (cached?.id && Array.isArray(cached.vehicles)) {
        setUser(cached)
        setIsLoggedIn(true)
      }
    } catch {
      return
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // skip firebase on the guest path
      const [{ auth, db }, { signInWithEmailAndPassword }, { doc, getDoc }] = await Promise.all([
        import("@/lib/firebase"), import("firebase/auth"), import("firebase/firestore"),
      ])
      const { user: account } = await signInWithEmailAndPassword(auth, email, password)
      const profile = await getDoc(doc(db, "users", account.uid))
      if (!profile.exists()) {
        await auth.signOut()
        return false
      }
      const data = profile.data() as User
      setUser(data)
      setIsLoggedIn(true)
      try {
        localStorage.setItem("autoclaim_user", JSON.stringify(data))
      } catch {
        // session only in browsers with storage disabled
      }
      return true
    } catch {
      return false
    }
  }

  const logout = () => {
    setUser(null)
    setIsLoggedIn(false)
    void import("@/lib/firebase").then(({ auth }) => auth.signOut())
    try {
      localStorage.removeItem("autoclaim_user")
    } catch {
      // storage blocked
    }
  }

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData }
      setUser(updatedUser)
      localStorage.setItem("autoclaim_user", JSON.stringify(updatedUser))
    }
  }

  const addVehicle = (vehicleData: Omit<Vehicle, "id" | "isDefault">) => {
    if (user) {
      const newVehicle: Vehicle = {
        ...vehicleData,
        id: Date.now().toString(),
        isDefault: user.vehicles.length === 0, // First vehicle becomes default
      }
      const updatedUser = {
        ...user,
        vehicles: [...user.vehicles, newVehicle],
      }
      setUser(updatedUser)
      localStorage.setItem("autoclaim_user", JSON.stringify(updatedUser))
    }
  }

  const updateVehicle = (vehicleId: string, vehicleData: Partial<Vehicle>) => {
    if (user) {
      const updatedUser = {
        ...user,
        vehicles: user.vehicles.map((v) => (v.id === vehicleId ? { ...v, ...vehicleData } : v)),
      }
      setUser(updatedUser)
      localStorage.setItem("autoclaim_user", JSON.stringify(updatedUser))
    }
  }

  const deleteVehicle = (vehicleId: string) => {
    if (user) {
      const vehicleToDelete = user.vehicles.find((v) => v.id === vehicleId)
      const updatedVehicles = user.vehicles.filter((v) => v.id !== vehicleId)

      // If we deleted the default vehicle, make the first remaining vehicle default
      if (vehicleToDelete?.isDefault && updatedVehicles.length > 0) {
        updatedVehicles[0].isDefault = true
      }

      const updatedUser = {
        ...user,
        vehicles: updatedVehicles,
      }
      setUser(updatedUser)
      localStorage.setItem("autoclaim_user", JSON.stringify(updatedUser))
    }
  }

  const setDefaultVehicle = (vehicleId: string) => {
    if (user) {
      const updatedUser = {
        ...user,
        vehicles: user.vehicles.map((v) => ({ ...v, isDefault: v.id === vehicleId })),
      }
      setUser(updatedUser)
      localStorage.setItem("autoclaim_user", JSON.stringify(updatedUser))
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        login,
        logout,
        updateUser,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        setDefaultVehicle,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
