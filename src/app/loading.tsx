export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto animate-pulse">
      <div className="h-6 w-24 bg-gray-200 rounded-xl" />   
      <div className="h-6 w-32 bg-gray-200 rounded-xl" />
      <div className="h-6 w-40  rounded-xl" />
      <div className="h-24 bg-gray-200 rounded-2xl" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-16 bg-gray-200 rounded-xl" />
        <div className="h-16 bg-gray-200 rounded-xl" />
      </div>
      <div className="h-40 bg-gray-200 rounded-2xl" />
    </div>
  );
}