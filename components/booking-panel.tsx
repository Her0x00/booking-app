"use client"

import { useEffect, useState } from "react"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"

interface Room {
    id: string
    roomNumber: number
    isReserved: boolean
}

interface BookingPanelProps {
    selectedDate?: Date
    onBookingSuccess?: () => void
}

const TIME_SLOTS = [
    { value: "09:00", label: "09:00 – 10:00", hour: 9 },
    { value: "10:00", label: "10:00 – 11:00", hour: 10 },
    { value: "11:00", label: "11:00 – 12:00", hour: 11 },
    { value: "13:00", label: "13:00 – 14:00", hour: 13 },
    { value: "14:00", label: "14:00 – 15:00", hour: 14 },
    { value: "15:00", label: "15:00 – 16:00", hour: 15 },
];

export function BookingPanel({ selectedDate, onBookingSuccess }: BookingPanelProps) {
    const [rooms, setRooms] = useState<Room[]>([])
    const [selectedRoom, setSelectedRoom] = useState<string>("")
    const [selectedTime, setSelectedTime] = useState<string>("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string>("")
    const [bookedHours, setBookedHours] = useState<number[]>([])
    const [checkingAvailability, setCheckingAvailability] = useState(false)

    // Load rooms on mount
    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const response = await fetch("/api/rooms")
                if (!response.ok) throw new Error("Failed to fetch rooms")
                const data = await response.json()
                setRooms(data)
            } catch (err) {
                setError("Failed to load rooms")
                console.error(err)
            }
        }
        fetchRooms()
    }, [])

    // Check availability when room or date changes
    useEffect(() => {
        if (!selectedRoom || !selectedDate) {
            setBookedHours([])
            return
        }

        const checkAvailability = async () => {
            setCheckingAvailability(true)
            try {
                const params = new URLSearchParams({
                    roomId: selectedRoom,
                    date: selectedDate.toISOString(),
                })
                const response = await fetch(`/api/bookings/availability?${params}`)
                if (!response.ok) throw new Error("Failed to check availability")
                const data = await response.json()
                setBookedHours(data.booked)
            } catch (err) {
                console.error("Failed to check availability:", err)
            } finally {
                setCheckingAvailability(false)
            }
        }

        checkAvailability()
    }, [selectedRoom, selectedDate])

    const handleBooking = async () => {
        if (!selectedRoom || !selectedTime || !selectedDate) {
            setError("Please select a room, time, and date")
            return
        }

        setLoading(true)
        setError("")

        try {
            // Combine date and time
            const [hours] = selectedTime.split(":")
            const bookingDate = new Date(selectedDate)
            bookingDate.setHours(parseInt(hours), 0, 0, 0)

            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roomId: selectedRoom,
                    date: bookingDate.toISOString(),
                }),
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || "Failed to create booking")
            }

            // Reset form
            setSelectedRoom("")
            setSelectedTime("")

            // Notify parent component
            onBookingSuccess?.()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create booking")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="rounded-2xl">
            <CardHeader>
                <CardTitle>Create booking</CardTitle>
                <p className="text-sm text-muted-foreground">
                    Choose a resource and time
                </p>
            </CardHeader>

            <CardContent className="space-y-5">
                {rooms.length === 0 && !error && (
                    <p className="text-sm text-yellow-600">Loading rooms...</p>
                )}
                <Select value={selectedRoom} onValueChange={setSelectedRoom} disabled={rooms.length === 0}>
                    <SelectTrigger>
                        <SelectValue placeholder={rooms.length === 0 ? "No rooms available" : "Select resource"} />
                    </SelectTrigger>
                    <SelectContent>
                        {rooms.map((room) => (
                            <SelectItem key={room.id} value={room.id}>
                                Room {room.roomNumber}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={selectedTime} onValueChange={setSelectedTime} disabled={checkingAvailability || !selectedRoom}>
                    <SelectTrigger>
                        <SelectValue placeholder={checkingAvailability ? "Checking availability..." : "Select time slot"} />
                    </SelectTrigger>
                    <SelectContent>
                        {TIME_SLOTS.map((slot) => {
                            const isBooked = bookedHours.includes(slot.hour)
                            return (
                                <SelectItem
                                    key={slot.value}
                                    value={slot.value}
                                    disabled={isBooked}
                                >
                                    {slot.label} {isBooked ? "- Booked" : ""}
                                </SelectItem>
                            )
                        })}
                    </SelectContent>
                </Select>

                {!selectedDate && (
                    <p className="text-sm text-red-500">Please select a date from the calendar</p>
                )}

                {error && (
                    <p className="text-sm text-red-500">{error}</p>
                )}

                <Button
                    className="w-full"
                    onClick={handleBooking}
                    disabled={loading || !selectedDate}
                >
                    {loading ? "Booking..." : "Confirm booking"}
                </Button>
            </CardContent>
        </Card>
    )
}
