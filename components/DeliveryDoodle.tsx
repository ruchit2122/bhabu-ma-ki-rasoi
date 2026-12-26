import Image from 'next/image';
import house from '@/public/brand/delivery/house.webp';
import tree from '@/public/brand/delivery/tree.webp';
import truck from '@/public/brand/delivery/truck.webp';
import wheel from '@/public/brand/delivery/wheel.webp';

// Centre of each wheel and its size, in % of the truck picture. Change them only with a new truck.webp.
const WHEELS = [{ x: 19.55, y: 99.36 }, { x: 81.45, y: 99.36 }];
const WHEEL_SIZE = 15.5;

/**
 * Drawn truck driving to a house. The road is as wide as the column. Everything on it is measured in --u:
 * 1% of the width on phones, a fixed small size on computers. The movement is in globals.css (drive, roll).
 */
export default function DeliveryDoodle() {
  return (
    <div aria-hidden="true" className="@container mt-2">
      <div className="relative h-[calc(26.5*var(--u))] overflow-hidden [--turn:1655deg] [--u:min(1cqw,3.6px)] md:[--turn:5000deg] md:[--u:2.3px]">
        <Image src={tree} alt="" sizes="60px" className="absolute bottom-[calc(2*var(--u))] left-[9cqw] w-[calc(11*var(--u))]" />
        <Image src={tree} alt="" sizes="60px" className="absolute bottom-[calc(2*var(--u))] left-[23cqw] w-[calc(8.5*var(--u))]" />
        <Image src={house} alt="" sizes="170px" className="absolute bottom-[calc(2*var(--u))] right-0 w-[calc(36*var(--u))] origin-bottom motion-safe:animate-welcome" />
        <span className="absolute inset-x-0 bottom-[calc(1.6*var(--u))] h-[2px] rounded-full bg-wine" />

        <div className="absolute bottom-[calc(4.1*var(--u))] left-0 w-[calc(29*var(--u))] motion-reduce:translate-x-[calc(100cqw-66*var(--u))] motion-safe:animate-drive">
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
