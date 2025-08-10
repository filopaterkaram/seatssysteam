"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, Check, Clock, X, AlertCircle, Loader2 } from "lucide-react"
import { getNotifications, markNotificationAsRead } from "@/lib/notifications"
import { toast } from "sonner"

interface NotificationsPanelProps {
  isOpen: boolean
  onClose: () => void
}

interface Notification {
  id: string
  booking_id: string
  type: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

export function NotificationsPanel({ isOpen, onClose }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      fetchNotifications()
    }
  }, [isOpen])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const result = await getNotifications()

      if (result.success && result.data) {
        setNotifications(result.data)
      } else {
        toast.error("حدث خطأ في جلب الإشعارات")
      }
    } catch (error) {
      console.error("خطأ في جلب الإشعارات:", error)
      toast.error("حدث خطأ في جلب الإشعارات")
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const result = await markNotificationAsRead(notificationId)

      if (result.success) {
        setNotifications((prev) =>
          prev.map((notif) => (notif.id === notificationId ? { ...notif, is_read: true } : notif)),
        )
        toast.success("تم تحديث الإشعار")
      } else {
        toast.error("حدث خطأ في تحديث الإشعار")
      }
    } catch (error) {
      console.error("خطأ في تحديث الإشعار:", error)
      toast.error("حدث خطأ في تحديث الإشعار")
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "booking_created":
        return <Bell className="w-5 h-5 text-blue-500" />
      case "booking_approved":
        return <Check className="w-5 h-5 text-green-500" />
      case "booking_rejected":
        return <X className="w-5 h-5 text-red-500" />
      case "payment_reminder":
        return <Clock className="w-5 h-5 text-yellow-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "booking_created":
        return "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800"
      case "booking_approved":
        return "from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800"
      case "booking_rejected":
        return "from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200 dark:border-red-800"
      case "payment_reminder":
        return "from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800"
      default:
        return "from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border-gray-200 dark:border-gray-800"
    }
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <Bell className="w-6 h-6 text-pink-600" />
            الإشعارات
            {unreadCount > 0 && <Badge className="bg-red-500 text-white">{unreadCount} جديد</Badge>}
          </DialogTitle>
          <DialogDescription>جميع الإشعارات المتعلقة بالحجوزات والأنشطة</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
            <span className="ml-2 text-lg">جاري تحميل الإشعارات...</span>
          </div>
        ) : (
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-4">
              {notifications.length === 0 ? (
                <Card className="text-center py-8">
                  <CardContent>
                    <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">لا توجد إشعارات حالياً</p>
                  </CardContent>
                </Card>
              ) : (
                notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`transition-all duration-200 ${
                      !notification.is_read
                        ? `bg-gradient-to-r ${getNotificationColor(notification.type)} shadow-lg`
                        : "bg-gray-50 dark:bg-gray-800"
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {getNotificationIcon(notification.type)}
                          <div>
                            <CardTitle className="text-lg">{notification.title}</CardTitle>
                            <CardDescription className="text-sm">
                              {new Date(notification.created_at).toLocaleString("ar-EG")}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!notification.is_read && (
                            <Badge
                              variant="secondary"
                              className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
                            >
                              جديد
                            </Badge>
                          )}
                          {!notification.is_read && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="h-8 px-3"
                            >
                              <Check className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{notification.message}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <Button
            variant="outline"
            onClick={fetchNotifications}
            disabled={loading}
            className="bg-white/50 backdrop-blur-sm"
          >
            تحديث الإشعارات
          </Button>
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
          >
            إغلاق
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
