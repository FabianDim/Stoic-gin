import { Box, Typography } from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import AwardsImage from "@/assets/wsc.png";
import StoicJourney from "@/assets/stoic-journeys-2.png";
import JuniperImage from "@/assets/GalleryImages/Juniper.png";
import BushImage from "@/assets/GalleryImages/bushimage.png";
import Gallery from "@/components/Gallery";
import StoicJourney2 from "@/assets/GalleryImages/stoic-journeys-2.png";
import LandingQuote from "@/components/LandingQuotes";
import ClearBottle from "@/assets/Bottle_photo.png";
import BuyNowButton from "@/components/BuyNowButton";
import PageContent from "@/components/PageContent";

function LandingPage() {
  const galleryComponents = [
    {
      title: "For the Love of Gin",
      body: "Based on our trials and on our flavour knowledge and experience, we have settled on a unique set of more than a dozen balanced botanicals that each play an essential role in this Dry Style gin.\n Savour the moment and ponder the promise of the awaiting personality of this gin.\n Smooth and full bodied; complex and well balanced (like any proper Stoic ought to be). It is a flavourful gin that treats the senses with the stimulation of its generous selection of carefully balanced and layered botanicals.\n​Juniper, coriander seed and roots provide the foundation for a range of lighter notes including from spices, citrus and berries. ​Subtle sweetness and a long, pleasant finish sum up this versatile, well-balanced and distinctly refreshing gin. ",
      image: JuniperImage,
      transition1: true,
      transition2: false,
    },
    {
      title: "Artisanal and independent",
      body: "The Stoic Gin is made in the Inner West of Sydney. An authentic, small batch and artisanal gin that represents the best of the Australian Craft Gin movement.\nThe Stoic Spirits ethos is based on the ideals of craft and artisanal endeavour. Our gin embodies the undeniable charm and quality that you can only find when a small-scale producer gives close attention to the creation process. The result is a superior and authentic product that values quality over quantity, and which reminds you of why you fell in love with gin in the first place.\nMade to foster the best things that independent craft has to offer.",
      image: BushImage,
      transition1: false,
      transition2: true,
    },
    {
      title: "Origins",
      body: "We are founded on years of hospitality experience with a heritage that stretches back to the Bars of Southern Italy in the early 1950's, where knowledge and experience were melded by an Artisan's Craft to create something memorably authentic- an experience that is greater than the sum of its parts.\nOur Gin is made by a pastry chef who became a student of distillation. We know about finding the best botanicals which we meticulously prepare and combine to deliver a full flavoured, balanced gin.\nStoic Spirits brings that background and passion to creating premium, small batch Sydney Made Gin.",
      image: StoicJourney2,
      transition1: true,
      transition2: false,
    },
  ];

  const midQuotes = [
    {
      body: "Because it's about the things you can control-like enjoying locally made world class gin with good friends!",
    },
    {
      body: "A generous selection of botanicals distilled to provide\n​a clear-sighted appreciation of the moment",
    },
    {
      body: "Our artisanal ethos imbues everything we do ​to\n create fine spirits you will love",
    },
  ];

  return (
    <DefaultLayout>
      <Box
        sx={{
          // The navigation overlays this section, so use the entire viewport.
          minHeight: "100vh",
          "@supports (height: 100dvh)": {
            minHeight: "100dvh",
          },
          width: "100%",
          backgroundImage: `url(${StoicJourney})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box sx={{ display: "flex", paddingBottom: "5vh" }}>
          <Box
            component="img"
            src={ClearBottle}
            alt="BottleImage"
            sx={{
              display: { xs: "none", md: "flex" },
              maxWidth: "15%",
              height: "90",
              marginLeft: "10%",
              marginTop: "4%",
              alignSelf: "center",
              justifySelf: "center",
            }}
          />
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              flexDirection: "column",
              alignItems: "center",
              paddingRight: "10vw",
              paddingLeft: "10vw",
            }}
          >
            <Box
              component="img"
              src={AwardsImage}
              alt="Awards"
              sx={{
                height: { md: "auto", xs: "100%" },
                width: { md: "auto", xs: "100%" },
                aspectRatio: "21/9",
              }}
            />

            <Box>
              <Typography
                variant="h1"
                sx={{
                  paddingBottom: "30px",
                  color: "white",
                  paddingTop: "40px",
                }}
              >
                The Stoic Gin
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  paddingBottom: "20px",
                  color: "white",
                }}
              >
                Small Batch- Premium- Artisanal Gin Proudly Independent ​Made in
                Sydney
              </Typography>
            </Box>
            <Box>
              <BuyNowButton />
            </Box>
          </Box>
        </Box>
      </Box>
      <PageContent>
        {galleryComponents.map((element, index) => (
          <Box key={element.title}>
            {midQuotes[index] && <LandingQuote body={midQuotes[index].body} />}

            <Gallery
              title={element.title}
              body={element.body}
              image={element.image}
              transition1={element.transition1}
              transition2={element.transition2}
            />
          </Box>
        ))}
      </PageContent>
    </DefaultLayout>
  );
}
export default LandingPage;
