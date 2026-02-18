"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface Booking {
    id: string
    date: string
    room: {
        roomNumber: number
    }
}

interface BookingListProps {
    refreshTrigger?: number
}

export function BookingList({ refreshTrigger }: BookingListProps) {
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string>("")
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const fetchBookings = async () => {
        setLoading(true)
        setError("")
        try {
            const response = await fetch("/api/bookings")
            if (!response.ok) {
                if (response.status === 401) {
                    setError("Please log in to see your bookings")
                    return
                }
                throw new Error("Failed to fetch bookings")
            }
            const data = await response.json()
            setBookings(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load bookings")
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBookings()
    }, [refreshTrigger])

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const handleDelete = async (bookingId: string) => {
        if (!confirm("Are you sure you want to delete this booking?")) {
            return
        }

        setDeletingId(bookingId)
        try {
            const response = await fetch("/api/bookings", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ bookingId }),
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || "Failed to delete booking")
            }

            // Remove the booking from the list
            setBookings(bookings.filter(b => b.id !== bookingId))
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to delete booking")
            console.error(err)
        } finally {
            setDeletingId(null)
        }
    }

    if (loading) return <div className="text-muted-foreground">Loading bookings...</div>

    if (error) return <div className="text-red-500">{error}</div>

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your upcoming bookings</h2>

            {bookings.length === 0 ? (
                <p className="text-muted-foreground">No bookings yet. Create one to get started!</p>
            ) : (
                <div className="grid gap-4">
                    {bookings.map((b) => (
                        <Card key={b.id} className="rounded-xl">
                            <CardContent className="flex items-center justify-between p-4">
                                <div>
                                    <p className="font-medium">Room {b.room.roomNumber}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(b.date)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge variant="secondary">Booked</Badge>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDelete(b.id)}
                                        disabled={deletingId === b.id}
                                    >
                                        {deletingId === b.id ? "Deleting..." : "Delete"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
