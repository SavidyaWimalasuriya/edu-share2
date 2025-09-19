import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state change:', event, session?.user?.email)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email, password, fullName, avatarUrl = null) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            avatar_url: avatarUrl,
          },
          emailRedirectTo: `${window.location.origin}/dashboard`
        },
      })

      if (error) {
        console.error('Signup error:', error)
        return { data, error }
      }

      // If signup successful, create profile immediately
      if (data.user) {
        console.log('Creating profile for new user:', data.user.id)
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([{
            id: data.user.id,
            full_name: fullName,
            avatar_url: avatarUrl,
          }])
          .select()
          .single()

        if (profileError) {
          console.error('Profile creation error:', profileError)
          // Don't fail signup if profile creation fails, just log it
        } else {
          console.log('Profile created successfully')
        }
      }

      return { data, error }
    } catch (err) {
      console.error('Signup exception:', err)
      return { data: null, error: { message: 'An unexpected error occurred during signup' } }
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) {
        console.error('Sign in error:', error)
        return { data, error }
      }
      
      console.log('Sign in successful, auth state change will handle user state')
      return { data, error }
    } catch (err) {
      console.error('Sign in exception:', err)
      return { data: null, error: { message: 'An unexpected error occurred during sign in' } }
    }
  }

  const signOut = async () => {
    try {
      console.log('Signing out user...')
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Sign out error:', error)
        return { error }
      }
      
      console.log('User signed out successfully')
      // Clear any local state if needed
      setUser(null)
      return { error: null }
    } catch (err) {
      console.error('Sign out exception:', err)
      return { error: { message: 'An unexpected error occurred during sign out' } }
    }
  }

  const updateProfile = async (updates) => {
    if (!user) {
      return { error: { message: 'No user logged in' } }
    }

    try {
      // First try to update existing profile
      let { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single()

      // If profile doesn't exist, create it
      if (error && error.code === 'PGRST116') {
        console.log('Profile not found, creating new profile')
        const { data: newData, error: insertError } = await supabase
          .from('profiles')
          .insert([{
            id: user.id,
            full_name: updates.full_name || user.user_metadata?.full_name || '',
            avatar_url: updates.avatar_url || user.user_metadata?.avatar_url || null
          }])
          .select()
          .single()

        if (insertError) {
          console.error('Profile creation error:', insertError)
          return { error: insertError }
        }
        
        data = newData
        error = null
      } else if (error) {
        console.error('Profile update error:', error)
        return { error }
      }

      // Update the auth user metadata if full_name is being updated
      if (updates.full_name) {
        const { error: authError } = await supabase.auth.updateUser({
          data: {
            full_name: updates.full_name
          }
        })

        if (authError) {
          console.error('Auth metadata update error:', authError)
          return { error: authError }
        }
      }

      // Trigger a profile refresh by dispatching a custom event
      window.dispatchEvent(new CustomEvent('profileUpdated', { 
        detail: { userId: user.id, profileData: data } 
      }))

      return { data, error: null }
    } catch (err) {
      console.error('Profile update exception:', err)
      return { error: { message: 'An unexpected error occurred while updating profile' } }
    }
  }

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
