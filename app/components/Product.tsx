"use client";
import { Image } from "@nextui-org/react";
import Link from "next/link";
import cc from "classcat";
import { Card, CardHeader, CardBody, CardFooter } from "@nextui-org/react";
import { ProductProps } from "../types/product";

// function Product({ media, name, permalink, price, className }) {
//   const imageClass = cc([
//     "relative rounded-lg hover:rounded-none overflow-hidden w-full transition-all",
//     className,
//   ]);

//   return (
//     <Link href={`/products/${permalink}`}>
//       <a className="group relative">
//         {media?.source && (
//           <div className={imageClass}>
//             <Image
//               src={media.source}
//               alt={Product.name}
//               layout="fill"
//               sizes="616px, (min-width: 768px): 352px, (min-width: 1024px): 232px, (min-width: 1280px): 288px"
//               className="object-cover"
//               priority={true}
//             />
//           </div>
//         )}
//         <div className="flex justify-between py-2 md:py-3 space-x-1">
//           <span className="text-sm md:text-base lg:text-lg">{name}</span>
//           <span className="text-sm md:text-base lg:text-lg">
//             {price.formatted_with_symbol}
//           </span>
//         </div>
//       </a>
//     </Link>
//   );
// }

function Product({
  media,
  name,
  permalink,
  price,
  className,
  category,
}: ProductProps) {
  const imageClass = cc([
    "relative rounded-lg hover:rounded-none overflow-hidden w-full transition-all",
    className,
  ]);

  return (
    <Card
      isPressable
      isHoverable
      className="w-full h-[250px] max-w-[300px] overflow-hidden"
      as={Link}
      href={`/product/${permalink}`}
    >
      <CardHeader className="absolute z-10 top-[5px]">
        <div className="flex flex-col">
          <p
            style={{
              fontSize: "12px",
              fontWeight: "bold",
              color: "#9E9E9E",
              textTransform: "uppercase",
            }}
          >
            {category || "Uncategorized"}
          </p>
        </div>
      </CardHeader>
      <CardBody className="p-0 overflow-hidden flex-1">
        <Image
          src={
            media.source
              ? media.source
              : "https://previews.123rf.com/images/latkun/latkun1712/latkun171200130/92172856-empty-transparent-background-seamless-pattern.jpg"
          }
          className="z-0 w-full h-full object-cover"
          alt={name}
        />
      </CardBody>
      <CardFooter className="absolute bottom-0 z-10 border-t-1 border-white/20 bg-black/40 justify-between items-center">
        <div className="flex flex-col items-start">
          <p className="text-white font-medium text-lg leading-tight">{name}</p>
        </div>
        <p className="text-white/80 text-tiny font-semibold">
          {price.formatted_with_symbol}
        </p>
      </CardFooter>

      {/*<CardFooter className="justify-between items-center">
  <b className="text-small">{name}</b>
  <p className="text-default-500 font-semibold text-small">
    {price.formatted_with_symbol}
  </p>
</CardFooter>*/}
    </Card>
  );
}

export default Product;
