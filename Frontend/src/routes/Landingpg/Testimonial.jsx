import { twMerge } from "tailwind-merge";
import Marquee from "../../components/LandingPg/Marquee";
import { reviews } from "../../constants";

const firstRow = reviews.slice(0, reviews.length / 2);
const secondRow = reviews.slice(reviews.length / 2);

const ReviewCard = ({ img, name, username, body }) => {
  return (
    <figure
      className={twMerge(
        `
        relative h-full w-64 cursor-pointer overflow-hidden 
        rounded-2xl p-5 
        bg-aqua/10 backdrop-blur-md
        border border-aqua/20
        shadow-[0_0_30px_rgba(51,194,204,0.08)]
        transition-all duration-300
        hover:bg-aqua/15 
        hover:border-aqua/40
        hover:shadow-[0_0_40px_rgba(51,194,204,0.25)]
        hover:-translate-y-2
        `
      )}
    >
      <div className="flex flex-row items-center gap-2">
        <img
          className="rounded-full bg-white/10"
          width="32"
          height="32"
          alt=""
          src={img}
        />
        <div className="flex flex-col">
          <figcaption className="text-sm font-medium text-white">{name}</figcaption>
          <p className="text-xs font-medium text-white/40">{username}</p>
        </div>
      </div>
      <blockquote className="mt-2 text-sm">{body}</blockquote>
    </figure>
  );
};

const Testimonial = () => {
  return (
    <div className="items-start mt-25 md:mt-35 c-space">
      <h2 className="text-heading">What Debaters Say</h2>
      <div className="relative flex flex-col items-center justify-center w-full mt-12 overflow-hidden">
        <Marquee pauseOnHover className="[--duration:20s]">
          {firstRow.map((review) => (
            <ReviewCard key={review.username} {...review} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover className="[--duration:20s]">
          {secondRow.map((review) => (
            <ReviewCard key={review.username} {...review} />
          ))}
        </Marquee>
        <div className="absolute inset-y-0 left-0 w-1/6 pointer-events-none bg-gradient-to-r from-black via-[#01020a] to-transparent"></div>
        <div className="absolute inset-y-0 right-0 w-1/6 pointer-events-none bg-gradient-to-l from-black via-[#01020a] to-transparent"></div>
      </div>
    </div>
  );
}

export default Testimonial;