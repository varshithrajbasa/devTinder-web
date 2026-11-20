const ProfileCard = ({
    user = {},
    actionType = "preview",
    onConnect,
    onPass,
    className = "",
}) => {
    if (!user) return null;

    const {
        firstName = "Developer",
        lastName = "",
        photoUrl = "",
        age: userAge,
        yearOfBirth,
        gender = "",
        about = "",
        skills = [],
        isVerified = false,
    } = user;

    const fullName = `${firstName} ${lastName}`.trim() || "Developer";
    const calculatedAge =
        userAge ||
        (yearOfBirth ? new Date().getFullYear() - Number(yearOfBirth) : null);

    const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
        fullName,
    )}&background=6366f1&color=fff&size=512`;

    const avatarSrc = photoUrl || fallbackAvatar;

    return (
        <div
            className={`card bg-base-300 w-full shadow-2xl overflow-hidden border border-base-200 transition-transform duration-200 hover:-translate-y-1 ${className}`}
        >
            <figure className="relative h-80 w-full bg-base-200 overflow-hidden">
                <img
                    src={avatarSrc}
                    alt={fullName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.src = fallbackAvatar;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-2xl font-black flex items-center gap-2 drop-shadow-md">
                        <span>{fullName}</span>
                        {calculatedAge && (
                            <span className="text-xl font-normal text-white/90">
                                {calculatedAge}
                            </span>
                        )}
                        {isVerified && (
                            <svg
                                width="20px"
                                height="20px"
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="text-primary fill-primary/20 shrink-0"
                            >
                                <path
                                    d="M9 12L11 14L15.5 9.5M17.9012 4.99851C18.1071 5.49653 18.5024 5.8924 19.0001 6.09907L20.7452 6.82198C21.2433 7.02828 21.639 7.42399 21.8453 7.92206C22.0516 8.42012 22.0516 8.97974 21.8453 9.47781L21.1229 11.2218C20.9165 11.7201 20.9162 12.2803 21.1236 12.7783L21.8447 14.5218C21.9469 14.7685 21.9996 15.0329 21.9996 15.2999C21.9997 15.567 21.9471 15.8314 21.8449 16.0781C21.7427 16.3249 21.5929 16.549 21.4041 16.7378C21.2152 16.9266 20.991 17.0764 20.7443 17.1785L19.0004 17.9009C18.5023 18.1068 18.1065 18.5021 17.8998 18.9998L17.1769 20.745C16.9706 21.2431 16.575 21.6388 16.0769 21.8451C15.5789 22.0514 15.0193 22.0514 14.5212 21.8451L12.7773 21.1227C12.2792 20.9169 11.7198 20.9173 11.2221 21.1239L9.47689 21.8458C8.97912 22.0516 8.42001 22.0514 7.92237 21.8453C7.42473 21.6391 7.02925 21.2439 6.82281 20.7464L6.09972 19.0006C5.8938 18.5026 5.49854 18.1067 5.00085 17.9L3.25566 17.1771C2.75783 16.9709 2.36226 16.5754 2.15588 16.0777C1.94951 15.5799 1.94923 15.0205 2.1551 14.5225L2.87746 12.7786C3.08325 12.2805 3.08283 11.7211 2.8763 11.2233L2.15497 9.47678C2.0527 9.2301 2.00004 8.96568 2 8.69863C1.99996 8.43159 2.05253 8.16715 2.15472 7.92043C2.25691 7.67372 2.40671 7.44955 2.59557 7.26075C2.78442 7.07195 3.00862 6.92222 3.25537 6.8201L4.9993 6.09772C5.49687 5.89197 5.89248 5.4972 6.0993 5.00006L6.82218 3.25481C7.02848 2.75674 7.42418 2.36103 7.92222 2.15473C8.42027 1.94842 8.97987 1.94842 9.47792 2.15473L11.2218 2.87712C11.7199 3.08291 12.2793 3.08249 12.7771 2.87595L14.523 2.15585C15.021 1.94966 15.5804 1.9497 16.0784 2.15597C16.5763 2.36223 16.972 2.75783 17.1783 3.25576L17.9014 5.00153L17.9012 4.99851Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </h3>
                    {gender && (
                        <p className="text-xs uppercase tracking-wider font-semibold text-white/80 capitalize drop-shadow-sm">
                            {gender}
                        </p>
                    )}
                </div>
            </figure>

            <div className="card-body p-5">
                <p className="text-sm text-base-content/80 line-clamp-3 leading-relaxed">
                    {about?.trim() ||
                        "Passionate software engineer looking to connect and collaborate on awesome projects."}
                </p>

                {skills && skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                        {skills.slice(0, 5).map((skill, i) => (
                            <span
                                key={i}
                                className="badge badge-primary badge-outline badge-xs px-2 py-2 font-medium"
                            >
                                {skill}
                            </span>
                        ))}
                        {skills.length > 5 && (
                            <span className="badge badge-ghost badge-xs px-2 py-2 text-base-content/60">
                                +{skills.length - 5} more
                            </span>
                        )}
                    </div>
                )}

                {/* Actions */}
                {actionType === "connect" ? (
                    <div className="pt-3 mt-2 border-t border-base-200 flex gap-2">
                        <button
                            type="button"
                            onClick={onConnect}
                            className="btn btn-primary btn-sm flex-1 gap-1.5 shadow-xs"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Connect
                        </button>
                        <button
                            type="button"
                            onClick={onPass}
                            className="btn btn-outline btn-sm px-3"
                            title="Pass"
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.5"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>
                ) : actionType === "preview" ? (
                    <div className="flex justify-center items-center gap-4 mt-4 pt-3 border-t border-base-200">
                        <button
                            type="button"
                            className="btn btn-circle btn-outline btn-error btn-md hover:scale-105 transition-transform"
                            title="Pass (Preview)"
                            disabled
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.5"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                        <button
                            type="button"
                            className="btn btn-circle btn-outline btn-success btn-md hover:scale-105 transition-transform"
                            title="Interested (Preview)"
                            disabled
                        >
                            <svg
                                className="w-5 h-5 fill-current"
                                viewBox="0 0 24 24"
                            >
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        </button>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ProfileCard;
