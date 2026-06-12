export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto animate-pulse">
      <div className="h-6 w-40 bg-gray-200 rounded-xl" />
      <div className="h-10 bg-gray-200 rounded-2xl" />
      <div className="flex gap-2">
        <div className="h-8 w-16 bg-gray-200 rounded-full" />
        <div className="h-8 w-20 bg-gray-200 rounded-full" />
        <div className="h-8 w-16 bg-gray-200 rounded-full" />
      </div>
      <div className="h-12 bg-gray-200 rounded-2xl" />
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-16 bg-gray-200 rounded-2xl" />
      ))}
    </div>
  );
}