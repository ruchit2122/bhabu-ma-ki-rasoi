import Image from 'next/image';
import house from '@/public/brand/delivery/house.webp';
import tree from '@/public/brand/delivery/tree.webp';
import truck from '@/public/brand/delivery/truck.webp';
import wheel from '@/public/brand/delivery/wheel.webp';

// Centre of each wheel and its size, in % of the truck picture. Change them only with a new truck.webp.
const WHEELS = [{ x: 19.55, y: 99.36 }, { x: 81.45, y: 99.36 }];
const WHEEL_SIZE = 15.5;

/** Drawn truck driving to a house. All sizes are in cqw (% of the width), so it looks the same on every screen. */
export default function DeliveryDoodle() {
  return (
    <div aria-hidden="true" className="@container mt-2 w-full max-w-md">
      <div className="relative h-[26.5cqw] overflow-hidden">
        <Image src={tree} alt="" sizes="60px" className="absolute bottom-[2cqw] left-[9cqw] w-[11cqw]" />
        <Image src={tree} alt="" sizes="60px" className="absolute bottom-[2cqw] left-[23cqw] w-[8.5cqw]" />
        <Image src={house} alt="" sizes="170px" className="absolute bottom-[2cqw] right-0 w-[36cqw] origin-bottom motion-safe:animate-welcome" />
        <span className="absolute inset-x-0 bottom-[1.6cqw] h-[0.55cqw] rounded-full bg-wine" />

        <div className="absolute bottom-[4.1cqw] left-0 w-[29cqw] motion-reduce:translate-x-[34cqw] motion-safe:animate-drive">
          <Image src={truck} alt="" sizes="140px" className="w-full motion-safe:animate-jolt" />
          {WHEELS.map((w) => (
            <span key={w.x} className="absolute aspect-square -translate-1/2" style={{ left: `${w.x}%`, top: `${w.y}%`, width: `${WHEEL_SIZE}%` }}>
              <Image src={wheel} alt="" sizes="32px" className="motion-safe:animate-roll" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
