export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto animate-pulse">
      <div className="h-8 w-24 bg-gray-200 rounded-xl" />
      
      <div className="h-20 bg-gray-200 rounded-2xl" />
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-28 bg-gray-200 rounded-2xl" />
      ))}
    </div>
  );
}