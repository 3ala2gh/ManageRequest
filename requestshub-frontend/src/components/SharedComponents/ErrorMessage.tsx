export default function ErrorMessage({
    error,
    Textcolor,
    borderColor,
}: {
    error: string;
    Textcolor: string;
    borderColor: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center  text-center    rounded-3xl  ">
            <div
                className={` px-4 py-2 rounded-lg border ${borderColor} mb-6 flex justify-center items-center gap-1.5`}
            >
                <svg
                    className={`w-8 h-8 ${Textcolor}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                </svg>

                <code
                    className={`${Textcolor} text-sm font-mono leading-relaxed`}
                >
                    {error}
                </code>
            </div>
        </div>
    );
}
