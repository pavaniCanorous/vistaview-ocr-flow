import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

import skyvenImg from '../../assets/images/v3.2/skyven.png';
import vrIcon from '../../assets/images/v3.2/vr-tour-icon.png';
import overlayPng from '../../assets/images/v3.2/feature-style-gradient.png';
import FeaturedPropertiesHeading from './FeaturedPropertiesHeading';
import { propertyApi } from '../../utils/api';
import { VR_TOUR_URL } from '../../utils/vrTourUrl';

const SKYVEN_VIEWER_ROUTE = '/skyven-with-surroundings-viewer';

type ApiFeaturedProperty = {
	property_id: string;
	name: string;
	main_photo_url: string | null;
};

type UiFeaturedProperty = {
	id: string;
	title: string;
	image: string;
	viewerRoute?: string;
	vrUrl?: string;
	propertyId?: string;
	isSkyven?: boolean;
};

const FeaturedPropertiesCarousel: React.FC = () => {
	const navigate = useNavigate();

	const [apiProperties, setApiProperties] = React.useState<ApiFeaturedProperty[]>([]);
	const [isLoading, setIsLoading] = React.useState<boolean>(true);

	React.useEffect(() => {
		let aborted = false;
		setIsLoading(true);
		propertyApi
			.get('/api/v1/common/public/builder/featured-properties/?page=1&page_size=10')
			.then((res) => {
				if (aborted) return;
				const results = (res.data?.data?.results || []) as ApiFeaturedProperty[];
				setApiProperties(Array.isArray(results) ? results : []);
			})
			.catch(() => {
				if (aborted) return;
				setApiProperties([]);
			})
			.finally(() => {
				if (!aborted) setIsLoading(false);
			});

		return () => {
			aborted = true;
		};
	}, []);

	// NOTE: Preferred behavior: show only Skyven when it exists in API results.
	// Fallback: if Skyven is not returned by API, show API list (so you can verify API wiring),
	// and if API is empty/unavailable, show local Skyven card.
	const properties: UiFeaturedProperty[] = React.useMemo(() => {
		const localSkyven: UiFeaturedProperty = {
			id: 'skyven',
			title: 'Skyven Residences',
			image: skyvenImg,
			viewerRoute: SKYVEN_VIEWER_ROUTE,
			isSkyven: true
		};

		if (isLoading) return [localSkyven];

		const apiMapped: UiFeaturedProperty[] = (apiProperties || []).map((p) => ({
			id: p.property_id,
			title: p.name,
			image: p.main_photo_url || skyvenImg,
			propertyId: p.property_id,
			isSkyven: (p.name || '').toLowerCase().includes('skyven')
		}));

		// Always prepend the local Skyven card first, then show API items
		const mapped: UiFeaturedProperty[] = [localSkyven, ...apiMapped];
		return mapped;
	}, [apiProperties, isLoading]);

	return (
		<section className="w-full">
			<div className="max-w-[1720px] mx-auto px-10 md:px-20 py-10 md:py-14">
				<div className="flex justify-center">
					<FeaturedPropertiesHeading className="text-2xl md:text-4xl font-semibold" />
				</div>
				<div className="mt-8 md:mt-10">
					<Swiper
						slidesPerView={5}
						spaceBetween={18}
						grabCursor={true}
						breakpoints={{
							0: { slidesPerView: 1.2, spaceBetween: 12 },
							480: { slidesPerView: 1.6, spaceBetween: 14 },
							640: { slidesPerView: 2.2, spaceBetween: 16 },
							768: { slidesPerView: 3.2, spaceBetween: 18 },
							1024: { slidesPerView: 5, spaceBetween: 18 },
							1280: { slidesPerView: 5, spaceBetween: 20 },
							1536: { slidesPerView: 5, spaceBetween: 22 }
						}}
					>
						{properties.map((p) => (
							<SwiperSlide key={p.id}>
								<div
									className="rounded-2xl overflow-hidden relative group border border-white/10 bg-black/20 cursor-pointer"
									onClick={() => {
										if (p.viewerRoute) {
											navigate(p.viewerRoute);
											return;
										}
										if (p.propertyId) {
											navigate(`/v3/builder-property/${p.propertyId}`, { state: { propertyId: p.propertyId } });
											return;
										}
										if (p.vrUrl) {
											window.open(p.vrUrl, '_blank', 'noopener,noreferrer');
										}
									}}
								>
									<img src={p.image} alt={p.title} className="w-full h-[240px] md:h-[300px] object-cover" />
									{/* overlay image above */}
									<div
										className="absolute inset-0"
										style={{ backgroundImage: `url(${overlayPng})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
									/>
									{/* bottom content */}
									<div className="absolute left-0 right-0 bottom-0 p-4 md:p-5 flex flex-col items-start justify-end gap-2">
										<p className="text-white text-sm md:text-base font-medium opacity-95">{p.title}</p>
										<div
											className="rounded-md p-[1.5px]"
											style={{ background: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 50%, #905E26 100%)' }}
										>
											<button
												className="flex items-center gap-2 text-[12px] md:text-[13px] text-white px-3 py-1.5 rounded-[6px] hover:opacity-95 transition"
												type="button"
												style={{ background: '#004236' }}
												onClick={() => {
													if (p.viewerRoute) {
														navigate(p.viewerRoute);
														return;
													}
													if (p.propertyId) {
														navigate(`/v3/builder-property/${p.propertyId}?media=vtour`, { state: { propertyId: p.propertyId } });
														return;
													}
													// Default VR tour link (non-property / fallback behavior)
													window.open(p.vrUrl || VR_TOUR_URL, '_blank', 'noopener,noreferrer');
												}}
											>
												<img src={vrIcon} alt="VR" className="w-4 h-4" />
												<span>VR Tour</span>
											</button>
										</div>
									</div>
								</div>
							</SwiperSlide>
						))}
					</Swiper>
				</div>
			</div>
		</section>
	);
};

export default FeaturedPropertiesCarousel; 