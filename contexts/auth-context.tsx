"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { doc, getDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"
import { signInWithEmailAndPassword } from "firebase/auth"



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

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("autoclaim_user")
    if (savedUser) {
      const userData = JSON.parse(savedUser)
      setUser(userData)
      setIsLoggedIn(true)
    }
  }, [])



const login = async (email: string, password: string): Promise<boolean> => {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const firebaseUser = cred.user

    // 🔥 Load full user profile from Firestore
    const userDocRef = doc(db, "users", firebaseUser.uid)
    const userSnap = await getDoc(userDocRef)

    if (userSnap.exists()) {
      const fullUserData = userSnap.data() as User

      setUser(fullUserData) // ✅ now types match
      setIsLoggedIn(true)
      localStorage.setItem("autoclaim_user", JSON.stringify(fullUserData))
      return true
    } else {
      console.error("User document not found in Firestore")
      return false
    }
  } catch (err) {
    console.error("Login error:", err)
    return false
  }
}

  

  const logout = () => {
    setUser(null)
    setIsLoggedIn(false)
    localStorage.removeItem("autoclaim_user")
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
