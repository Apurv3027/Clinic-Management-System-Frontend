const SkeletonCard = () => {
    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100 animate-pulse relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <div className="w-16 h-16 bg-gray-300 rounded-full"></div>
            </div>
            <div className="h-3 bg-gray-200 rounded-full w-24 mb-3"></div>
            <div className="h-8 bg-gray-200 rounded-lg w-16"></div>
        </div>
    );
};

export default SkeletonCard;
