import yt from "../../external/google.js";
import { errorHandler } from "../errorHandler.js";

const YTDurationToMilliseconds = (isoDurationString: string) => {
  const regex =
    /^P(?:([.,\d]+)Y)?(?:([.,\d]+)M)?(?:([.,\d]+)W)?(?:([.,\d]+)D)?T(?:([.,\d]+)H)?(?:([.,\d]+)M)?(?:([.,\d]+)S)?$/;

  const match = isoDurationString.match(regex);

  try {
    if (!match) return 0;
    const years = parseFloat(match[1] || "0");
    const months = parseFloat(match[2] || "0");
    const weeks = parseFloat(match[3] || "0");
    const days = parseFloat(match[4] || "0");
    const hours = parseFloat(match[5] || "0");
    const minutes = parseFloat(match[6] || "0");
    const seconds = parseFloat(match[7] || "0");

    const milliseconds =
      years * 31536000000 +
      months * 2629800000 +
      weeks * 604800000 +
      days * 86400000 +
      hours * 3600000 +
      minutes * 60000 +
      seconds * 1000;

    return milliseconds;
  } catch (error) {
    errorHandler({ error, functionName: "YTDurationToMilliseconds", message: "Error parsing ISO 8601 duration" });
    return 0;
  }
};

async function getAvailableVideos(catalog) {
  const allVideoIds = catalog.map((video) => video.id.videoId);
  const chunkedVideoIds = chunkArray(allVideoIds);
  const existsOnYTPromises = [];
  for (const chunk of chunkedVideoIds) {
    existsOnYTPromises.push(checkYouTubeLinksExist(chunk));
  }

  const existsOnYT = await Promise.all(existsOnYTPromises);
  const videoIds = existsOnYT.flat();
  return videoIds;
}

async function checkYouTubeLinksExist(videoIds) {
  try {
    const response = await yt.videos.list({
      id: [videoIds.join(",")],
      part: ["status"],
    });

    const videoData = response.data.items;
    if (videoData && videoData.length > 0) {
      return videoData.map((video) => video.id); // Returning found video IDs
    } else {
      return [];
    }
  } catch (error) {
    errorHandler({ error, functionName: "checkYouTubeLinksExist", message: "Error fetching video details" });
    return [];
  }
}

function chunkArray(arr) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += 50) {
    chunks.push(arr.slice(i, i + 50));
  }
  return chunks;
}

export { YTDurationToMilliseconds, getAvailableVideos };
