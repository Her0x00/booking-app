"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { useState } from "react"

interface BookingCalendarProps {
    onDateSelect?: (date: Date | undefined) => void
}

export function BookingCalendar({ onDateSelect }: BookingCalendarProps) {
    const [date, setDate] = useState<Date | undefined>(new Date())

    const handleDateChange = (newDate: Date | undefined) => {
        setDate(newDate)
        onDateSelect?.(newDate)
    }

    return (
        <Card className="rounded-2xl">
            <CardHeader>
                <CardTitle>Select date</CardTitle>
            </CardHeader>
            <CardContent>
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateChange}
                    className="rounded-md border"
                />
            </CardContent>
        </Card>
    )
}
