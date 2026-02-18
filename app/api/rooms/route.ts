import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const rooms = await prisma.room.findMany({
            orderBy: {
                roomNumber: "asc",
            },
        });

        return new Response(JSON.stringify(rooms), { status: 200 });
    } catch (error) {
        console.error("Fetch rooms error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to fetch rooms" }),
            { status: 500 }
        );
    }
}
