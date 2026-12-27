import { describe, expect, it } from "vitest";
import { citeKey, cleanDatasetName, distinctPaperCount, relatedPapers, shortAuthors, terms, toPaperRecord, yearOf } from "./papers";

const raw = {
  paper_id: "1711.07399v3",
  title: "V2V-PoseNet: Voxel-to-Voxel Prediction Network",
  authors: ["Gyeongsik Moon", "Ju Yong Chang", "Kyoung Mu Lee"],
  published: "2017-11-20T15:00:00+00:00",
  pdf_url: "https://arxiv.org/pdf/1711.07399v3",
  topic: "hand pose estimation",
  normalized: {
    problem: "3D hand and human pose estimation from a single depth map",
    methods: [["v2v_posenet", "V2V-PoseNet"], ["3d_cnn", "3D CNN"]],
    datasets: [["nyu", "/datasets/NYU"], ["msra", "/dataset/description/MSRA is a dataset of 76,500 depth images captured from nine subjects performing seventeen gestures"]],
    limitations_explicit: [["perspective_distortion", "perspective distortion in 2D depth map"]],
    future_work: [],
  },
};

describe("terms", () => {
  it("reads [id, label] pairs and plain strings, once each", () => {
    expect(terms([["cnn", "CNN"], "lstm", ["cnn", "CNN again"]])).toEqual([
      { id: "cnn", label: "CNN" },
      { id: "lstm", label: "lstm" },
    ]);
  });

  it("falls back to the id when cleaning rejects the label", () => {
    expect(terms([["msra", "a very long description ".repeat(5)]], cleanDatasetName)).toEqual([
      { id: "msra", label: "msra" },
    ]);
  });
});

describe("cleanDatasetName", () => {
  it("trims the path extraction sometimes records", () => {
    expect(cleanDatasetName("/datasets/NYU")).toBe("NYU");
    expect(cleanDatasetName("/dataset/name/DHG-14/28")).toBe("DHG-14/28");
    expect(cleanDatasetName("/DHG-14/28")).toBe("DHG-14/28");
  });

  it("drops a sentence describing the dataset", () => {
    expect(cleanDatasetName("/dataset/description/" + "NYU contains 72757 training frames ".repeat(3))).toBeNull();
  });
});

describe("toPaperRecord", () => {
  it("flattens a processed paper", () => {
    const paper = toPaperRecord(raw);
    expect(paper.id).toBe("1711.07399v3");
    expect(paper.year).toBe(2017);
    expect(paper.methods.map((t) => t.label)).toEqual(["V2V-PoseNet", "3D CNN"]);
    expect(paper.datasets.map((t) => t.label)).toEqual(["NYU", "msra"]);
    expect(paper.limitations[0].label).toBe("perspective distortion in 2D depth map");
  });

  it("reads the problem as a sentence when normalization left an id", () => {
    const id = { normalized: { problem: "monocular_depth_estimation" } };
    expect(toPaperRecord(id).problem).toBe("monocular depth estimation");
    expect(toPaperRecord({ ...id, extraction: { problem: "Estimating depth from one image" } }).problem).toBe(
      "Estimating depth from one image",
    );
    expect(toPaperRecord(raw).problem).toBe("3D hand and human pose estimation from a single depth map");
  });

  it("survives a paper with no record at all", () => {
    const paper = toPaperRecord({ title: "Bare" });
    expect(paper.methods).toEqual([]);
    expect(paper.year).toBeNull();
  });
});

describe("yearOf", () => {
  it("reads the year off an ISO date", () => {
    expect(yearOf("2016-04-21T06:55:42+00:00")).toBe(2016);
    expect(yearOf("")).toBeNull();
  });
});

describe("shortAuthors", () => {
  it("shortens long author lists", () => {
    expect(shortAuthors(["Gyeongsik Moon", "Ju Yong Chang", "Kyoung Mu Lee"])).toBe("Moon et al.");
    expect(shortAuthors(["Emad Barsoum"])).toBe("Emad Barsoum");
    expect(shortAuthors([])).toBe("Unknown authors");
  });
});

describe("relatedPapers", () => {
  const papers = [
    toPaperRecord(raw),
    toPaperRecord({ paper_id: "2", title: "Gesture recognition with LSTMs", normalized: { methods: [["lstm", "LSTM"]] } }),
  ];

  it("finds the papers whose records share the suggestion's keywords", () => {
    const related = relatedPapers(
      { title: "S", abstract: "", keywords: ["perspective distortion", "V2V-PoseNet", "quantum annealing"] },
      papers,
    );
    expect(related).toHaveLength(1);
    expect(related[0].paper.id).toBe("1711.07399v3");
    expect(related[0].matched).toEqual(["perspective distortion", "V2V-PoseNet"]);
  });

  it("finds nothing when no keyword appears", () => {
    expect(relatedPapers({ title: "S", abstract: "", keywords: ["quantum annealing"] }, papers)).toEqual([]);
  });
});

describe("distinctPaperCount", () => {
  it("counts a paper found under two sub-topics once", () => {
    expect(distinctPaperCount([{ paper_id: "a" }, { paper_id: "b" }, { paper_id: "a" }])).toBe(2);
  });

  it("falls back when there is nothing to count", () => {
    expect(distinctPaperCount(undefined, 7)).toBe(7);
  });
});

describe("citeKey", () => {
  it("is the first author's surname and the year", () => {
    expect(citeKey(["Gyeongsik Moon", "Ju Yong Chang"], 2018)).toBe("Moon 2018");
  });

  it("says when the author or year is unknown", () => {
    expect(citeKey([], 2020)).toBe("Anon. 2020");
    expect(citeKey(["Emad Barsoum"], null)).toBe("Barsoum n.d.");
  });
});
