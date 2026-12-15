/**
 * Wraps every route (signed in or not): the page, plus app-wide UI that must
 * outlive navigation, such as the Toaster, so a toast raised just before a
 * redirect is still shown.
 *
 */

import { Outlet } from '@tanstack/react-router'
import Toaster from '@/components/Toast'

export default function RootLayout() {
  return (
    <>
      <Outlet />
      {/* Raise toasts with `toast.success(...)` from '@/store/toast'. */}
      <Toaster />
    </>
  )
}
