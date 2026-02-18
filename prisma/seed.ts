import prisma from "@/lib/prisma";

async function main() {
    console.log("Creating rooms...");

    // Create rooms
    const rooms = await prisma.room.createMany({
        data: [
            { roomNumber: 1 },
            { roomNumber: 2 },
            { roomNumber: 3 },
            { roomNumber: 4 },
            { roomNumber: 5 },
        ],
    });

    console.log(`Created ${rooms.count} rooms`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
