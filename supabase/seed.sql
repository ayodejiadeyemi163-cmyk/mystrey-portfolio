-- The 12 books, in shelf order.
insert into public.projects (slug, name, category, status, colour, description, tags, url, screenshot_url, sort_order, published) values
('prochess-academy','ProChess Academy','Website','Live','#0E1B3D','Academy site built to win parents and schools.','{"Next.js","Tailwind","Vercel"}',null,null,1,true),
('phamus-vogue','Phamus Vogue','Website','Live','#F6F1E7','Clothing store with product pages and an owner guide.','{"Next.js","Tailwind","Vercel"}','https://phamus-vogue.vercel.app',null,2,true),
('love-cottage','Love Cottage','Website','Live','#F4C9C3','Full revamp of an existing business site with an owner admin panel.','{"Next.js","Tailwind","Admin panel","Vercel"}','https://love-cottage.vercel.app',null,3,true),
('udalla-global-concepts','Udalla Global Concepts (Incora)','Platform','Live preview','#0F4C5C','Business registration platform across several countries.','{"Next.js","Admin panel","Vercel"}','https://incora-six.vercel.app',null,4,true),
('uyi-anam-nkwa','Uyi Anam Nkwa','Website','In build','#4B1F6F','Bead-making brand site with product uploads and a 3D hero.','{"Next.js","Tailwind","Admin panel","3D"}',null,null,5,true),
('pronexus','Pronexus','Website','In build','#1B3A8A','Premium construction company site.','{"Next.js","Tailwind","Vercel"}',null,null,6,true),
('propoint-transport','Propoint Transport','Website','In build','#0C0C0E','Premium executive transportation site.','{"Next.js","Tailwind","Vercel"}',null,null,7,true),
('chessstream-africa','ChessStream Africa','Platform','In build','#FF6A13','Live broadcasting platform for African tournaments on the Lichess API.','{"Lichess API","Next.js","Vercel"}',null,null,8,true),
('openings-endgames-trainer','Openings and Endgames Trainer','App','In build','#1F4D3A','Training app with paid access through Opay.','{"Opay"}',null,null,9,true),
('morningmail','MorningMail','App','In build','#FFC59B','Python and FastAPI app that sends AI-drafted morning emails on a schedule.','{"Python","FastAPI"}',null,null,10,true),
('photographer-portfolio','Photographer Portfolio','Website','Concept','#111111','Booking site that syncs new photos from Instagram.','{"Booking"}',null,null,11,true),
('bumpa-alternative','Bumpa Alternative','Platform','Concept','#FF4D4D','Business website and sales platform for Nigerian owners.','{"E-commerce","Next.js","Admin panel"}',null,null,12,true)
on conflict (slug) do nothing;
