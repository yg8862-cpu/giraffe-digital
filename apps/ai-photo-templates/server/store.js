const fs = require("fs");
const path = require("path");

function createStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const jobs = new Map();

  function jobDir(jobId) {
    return path.join(dataDir, jobId);
  }

  function metaPath(jobId) {
    return path.join(jobDir(jobId), "job.json");
  }

  function persist(job) {
    fs.mkdirSync(jobDir(job.jobId), { recursive: true });
    fs.writeFileSync(metaPath(job.jobId), JSON.stringify(job, null, 2));
  }

  function loadFromDisk(jobId) {
    const file = metaPath(jobId);
    if (!fs.existsSync(file)) return null;
    const job = JSON.parse(fs.readFileSync(file, "utf8"));
    jobs.set(jobId, job);
    return job;
  }

  return {
    dataDir,
    hdPath(jobId) {
      return path.join(jobDir(jobId), "hd.png");
    },
    previewPath(jobId) {
      return path.join(jobDir(jobId), "preview.png");
    },
    saveJob(job) {
      jobs.set(job.jobId, job);
      persist(job);
      return job;
    },
    getJob(jobId) {
      return jobs.get(jobId) || loadFromDisk(jobId);
    },
    updateJob(jobId, patch) {
      const job = this.getJob(jobId);
      if (!job) return null;
      const next = { ...job, ...patch, updatedAt: new Date().toISOString() };
      return this.saveJob(next);
    }
  };
}

module.exports = { createStore };
