async function downloadMedia(req, res, next) {
  try {
    res.status(410).json({
      error: "Media files are stored in Cloudinary. Use snapshot_cloud_url or audio_cloud_url from the CSV export."
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { downloadMedia };
