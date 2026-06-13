"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { initialExperiments } from "@/modules/experiments/data/initial-experiments";
import {
  deriveExperimentStatus,
  generateActivityId,
  generateExperimentId,
} from "@/modules/experiments/lib/utils";
import type {
  CreateExperimentInput,
  Experiment,
  ExperimentFilters,
} from "@/modules/experiments/types";
import { initialMockTasks } from "@/modules/tasks/data/mock-tasks";
import {
  buildDefaultTimeline,
  formatLogTime,
  generateTaskId,
} from "@/modules/tasks/lib/utils";
import type { AITask, CreateTaskInput, TaskFilters } from "@/modules/tasks/types";

const defaultTaskFilters: TaskFilters = {
  search: "",
  experiment: "all",
  type: "all",
  status: "all",
  computeTarget: "all",
  sort: "newest",
};

const defaultExperimentFilters: ExperimentFilters = {
  search: "",
  status: "all",
  baseModel: "all",
  dataset: "all",
  sort: "newest",
};

function appendTaskLog(task: AITask, message: string): AITask {
  return {
    ...task,
    logs: [...task.logs, { time: formatLogTime(), message }],
  };
}

function completeTask(task: AITask): AITask {
  const finishedAt = new Date().toISOString();
  const started = task.startedAt ? new Date(task.startedAt).getTime() : Date.now();
  const artifacts: AITask["artifacts"] = [];

  if (task.hyperparameters.enableCheckpoint) {
    artifacts.push({
      id: `${task.id}-ckpt`,
      name: `${task.name.split(" ")[0]?.toLowerCase() ?? "model"}-checkpoint.safetensors`,
      type: "Checkpoint file",
      size: "1.2 GB",
    });
  }
  if (task.type === "Fine-tuning" || task.type === "Training") {
    artifacts.push({
      id: `${task.id}-model`,
      name: "fine-tuned-adapter",
      type: "Fine-tuned model",
      size: "340 MB",
    });
  }
  if (
    task.hyperparameters.enableEvaluationAfterRun ||
    task.type === "Evaluation" ||
    task.type === "Benchmark"
  ) {
    artifacts.push({
      id: `${task.id}-eval`,
      name: "evaluation-report.html",
      type: "Evaluation report",
      size: "1.8 MB",
    });
  }
  if (task.type === "Generation" || task.type === "Dataset Processing") {
    artifacts.push({
      id: `${task.id}-ds`,
      name: "generated-dataset.jsonl",
      type: "Generated dataset",
      size: "24 MB",
    });
  }
  if (task.type === "Export") {
    artifacts.push({
      id: `${task.id}-export`,
      name: "model-export.gguf",
      type: "Exported model",
      size: "4.1 GB",
    });
  }
  if (task.type === "RAG Indexing") {
    artifacts.push({
      id: `${task.id}-index`,
      name: "vector-index.chroma",
      type: "Vector index",
      size: "48 MB",
    });
  }
  if (task.type === "RAG QA Generation") {
    artifacts.push({
      id: `${task.id}-qa`,
      name: "rag-qa-dataset.jsonl",
      type: "RAG QA dataset",
      size: "320 KB",
    });
  }
  if (task.type === "Embedding Fine-tuning") {
    artifacts.push({
      id: `${task.id}-emb`,
      name: "fine-tuned-embedding.safetensors",
      type: "Fine-tuned embedding",
      size: "420 MB",
    });
  }
  if (task.type === "RAG Evaluation") {
    artifacts.push(
      {
        id: `${task.id}-eval`,
        name: "rag-evaluation-report.html",
        type: "RAG evaluation report",
        size: "2.4 MB",
      },
      {
        id: `${task.id}-metrics`,
        name: "rag-metrics.json",
        type: "RAG metrics",
        size: "12 KB",
      }
    );
  }
  artifacts.push({
    id: `${task.id}-log`,
    name: "run.log",
    type: "Log file",
    size: "128 KB",
  });

  return appendTaskLog(
    {
      ...task,
      status: "Completed",
      progress: 100,
      finishedAt,
      durationMs: Date.now() - started,
      outputStatus: "Ready",
      artifacts,
      resourceUsage: { ...task.resourceUsage, gpu: 0, vram: 0 },
      timeline: task.timeline.map((step) => {
        if (step.id === "running" || step.id === "checkpoint" || step.id === "evaluation") {
          return { ...step, status: "completed" as const };
        }
        if (step.id === "completed") {
          return { ...step, status: "completed" as const, label: "Completed" };
        }
        return step;
      }),
    },
    "Task completed successfully"
  );
}

type LlmOpsContextValue = {
  tasks: AITask[];
  experiments: Experiment[];
  getExperimentById: (id: string) => Experiment | undefined;
  taskFilters: TaskFilters;
  setTaskFilters: React.Dispatch<React.SetStateAction<TaskFilters>>;
  resetTaskFilters: () => void;
  filteredTasks: AITask[];
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedTask: AITask | null;
  isCreateTaskOpen: boolean;
  createTaskPresetExperimentId: string | null;
  openCreateTask: (experimentId?: string) => void;
  closeCreateTask: () => void;
  createTask: (input: CreateTaskInput) => string | undefined;
  startTask: (id: string) => void;
  pauseTask: (id: string) => void;
  stopTask: (id: string) => void;
  retryTask: (id: string) => void;
  cloneTask: (id: string) => void;
  deleteTask: (id: string) => void;
  experimentFilters: ExperimentFilters;
  setExperimentFilters: React.Dispatch<React.SetStateAction<ExperimentFilters>>;
  resetExperimentFilters: () => void;
  filteredExperiments: Experiment[];
  selectedExperimentId: string | null;
  setSelectedExperimentId: (id: string | null) => void;
  selectedExperiment: Experiment | null;
  isCreateExperimentOpen: boolean;
  setIsCreateExperimentOpen: (open: boolean) => void;
  isEditExperimentOpen: boolean;
  setIsEditExperimentOpen: (open: boolean) => void;
  deleteExperimentTargetId: string | null;
  setDeleteExperimentTargetId: (id: string | null) => void;
  createExperiment: (input: CreateExperimentInput) => string;
  updateExperiment: (id: string, input: Partial<CreateExperimentInput>) => void;
  cloneExperiment: (id: string) => void;
  archiveExperiment: (id: string) => void;
  deleteExperiment: (id: string) => void;
  changeExperimentStatus: (id: string, status: Experiment["status"]) => void;
  appendExperimentActivity: (experimentId: string, type: string, message: string) => void;
};

const LlmOpsContext = createContext<LlmOpsContextValue | null>(null);

export function LlmOpsProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<AITask[]>(initialMockTasks);
  const [experiments, setExperiments] = useState<Experiment[]>(initialExperiments);
  const [taskFilters, setTaskFilters] = useState<TaskFilters>(defaultTaskFilters);
  const [experimentFilters, setExperimentFilters] =
    useState<ExperimentFilters>(defaultExperimentFilters);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedExperimentId, setSelectedExperimentId] = useState<string | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [createTaskPresetExperimentId, setCreateTaskPresetExperimentId] = useState<
    string | null
  >(null);
  const [isCreateExperimentOpen, setIsCreateExperimentOpen] = useState(false);
  const [isEditExperimentOpen, setIsEditExperimentOpen] = useState(false);
  const [deleteExperimentTargetId, setDeleteExperimentTargetId] = useState<string | null>(
    null
  );

  const getExperimentById = useCallback(
    (id: string) => experiments.find((e) => e.id === id),
    [experiments]
  );

  const appendExperimentActivity = useCallback(
    (experimentId: string, type: string, message: string) => {
      const createdAt = new Date().toISOString();
      setExperiments((prev) =>
        prev.map((exp) =>
          exp.id === experimentId
            ? {
                ...exp,
                updatedAt: createdAt,
                activityHistory: [
                  {
                    id: generateActivityId(),
                    experimentId,
                    type,
                    message,
                    createdAt,
                  },
                  ...exp.activityHistory,
                ],
              }
            : exp
        )
      );
    },
    []
  );

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    const q = taskFilters.search.trim().toLowerCase();

    if (q) {
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.experimentName.toLowerCase().includes(q)
      );
    }
    if (taskFilters.experiment !== "all") {
      result = result.filter((t) => t.experimentId === taskFilters.experiment);
    }
    if (taskFilters.type !== "all") {
      result = result.filter((t) => t.type === taskFilters.type);
    }
    if (taskFilters.status !== "all") {
      result = result.filter((t) => t.status === taskFilters.status);
    }
    if (taskFilters.computeTarget !== "all") {
      result = result.filter((t) => t.computeTarget === taskFilters.computeTarget);
    }

    result.sort((a, b) => {
      switch (taskFilters.sort) {
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "progress":
          return b.progress - a.progress;
        case "duration":
          return b.durationMs - a.durationMs;
        case "newest":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [tasks, taskFilters]);

  const filteredExperiments = useMemo(() => {
    let result = [...experiments];
    const q = experimentFilters.search.trim().toLowerCase();

    if (q) {
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(q) || e.owner.toLowerCase().includes(q)
      );
    }
    if (experimentFilters.status !== "all") {
      result = result.filter(
        (e) => deriveExperimentStatus(e, tasks) === experimentFilters.status
      );
    }
    if (experimentFilters.baseModel !== "all") {
      result = result.filter((e) => e.baseModel === experimentFilters.baseModel);
    }
    if (experimentFilters.dataset !== "all") {
      result = result.filter((e) => e.dataset === experimentFilters.dataset);
    }

    const taskCount = (id: string) => tasks.filter((t) => t.experimentId === id).length;

    result.sort((a, b) => {
      switch (experimentFilters.sort) {
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "updated":
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case "most-tasks":
          return taskCount(b.id) - taskCount(a.id);
        case "best-score":
          return b.bestScore - a.bestScore;
        case "newest":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [experiments, experimentFilters, tasks]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const selectedExperiment = useMemo(
    () => experiments.find((e) => e.id === selectedExperimentId) ?? null,
    [experiments, selectedExperimentId]
  );

  const updateTask = useCallback((id: string, updater: (task: AITask) => AITask) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? updater(t) : t)));
  }, []);

  const openCreateTask = useCallback((experimentId?: string) => {
    setCreateTaskPresetExperimentId(experimentId ?? null);
    setIsCreateTaskOpen(true);
  }, []);

  const closeCreateTask = useCallback(() => {
    setIsCreateTaskOpen(false);
    setCreateTaskPresetExperimentId(null);
  }, []);

  const createTask = useCallback(
    (input: CreateTaskInput) => {
      const experiment = getExperimentById(input.experimentId);
      if (!experiment) return undefined;

      const id = generateTaskId();
      const createdAt = new Date().toISOString();
      const newTask: AITask = {
        id,
        name: input.name,
        type: input.type,
        experimentId: experiment.id,
        experimentName: experiment.name,
        status: "Queued",
        progress: 0,
        computeTarget: input.computeTarget,
        engine: input.engine,
        createdAt,
        durationMs: 0,
        outputStatus: "None",
        description: input.description,
        owner: "Admin-NQR",
        priority: input.priority,
        baseModel: input.baseModel,
        dataset: input.dataset,
        gpuRequired: input.gpuRequired,
        runtime: "Auto-detected",
        hyperparameters: input.hyperparameters,
        logs: [
          { time: formatLogTime(), message: "Task created" },
          { time: formatLogTime(), message: "Task queued" },
        ],
        artifacts: [],
        resourceUsage: {
          gpu: 0,
          vram: 0,
          cpu: 0,
          memory: 0,
          tokensProcessed: 0,
          estimatedCost: 0,
        },
        timeline: buildDefaultTimeline().map((s, i) =>
          i <= 1 ? { ...s, status: i === 0 ? "completed" : "active" } : s
        ),
      };
      setTasks((prev) => [newTask, ...prev]);
      appendExperimentActivity(
        experiment.id,
        "task_created",
        `Task created: ${newTask.name}`
      );
      closeCreateTask();
      return id;
    },
    [appendExperimentActivity, closeCreateTask, getExperimentById]
  );

  const startTask = useCallback(
    (id: string) => {
      updateTask(id, (task) => {
        if (task.status !== "Draft" && task.status !== "Queued" && task.status !== "Paused") {
          return task;
        }
        const startedAt = task.startedAt ?? new Date().toISOString();
        appendExperimentActivity(task.experimentId, "task_started", `Task started: ${task.name}`);
        return appendTaskLog(
          {
            ...task,
            status: "Running",
            startedAt,
            outputStatus: "Pending",
            resourceUsage: {
              ...task.resourceUsage,
              gpu: task.gpuRequired > 0 ? 45 + Math.floor(Math.random() * 30) : 0,
              vram: task.gpuRequired > 0 ? 35 + Math.floor(Math.random() * 25) : 0,
              cpu: 25 + Math.floor(Math.random() * 20),
              memory: 30 + Math.floor(Math.random() * 25),
            },
            timeline: task.timeline.map((s) => {
              if (s.id === "queued") return { ...s, status: "completed" };
              if (s.id === "started" || s.id === "running") return { ...s, status: "active" };
              return s;
            }),
          },
          task.status === "Paused" ? "Task resumed" : "Training started"
        );
      });
    },
    [appendExperimentActivity, updateTask]
  );

  const pauseTask = useCallback(
    (id: string) => {
      updateTask(id, (task) => {
        if (task.status !== "Running") return task;
        return appendTaskLog({ ...task, status: "Paused" }, "Task paused by user");
      });
    },
    [updateTask]
  );

  const stopTask = useCallback(
    (id: string) => {
      updateTask(id, (task) => {
        if (task.status !== "Running" && task.status !== "Paused" && task.status !== "Retrying") {
          return task;
        }
        return appendTaskLog(
          {
            ...task,
            status: "Cancelled",
            finishedAt: new Date().toISOString(),
            outputStatus: "None",
            timeline: task.timeline.map((s) =>
              s.id === "completed" ? { ...s, label: "Cancelled", status: "failed" } : s
            ),
          },
          "Task cancelled by user"
        );
      });
    },
    [updateTask]
  );

  const retryTask = useCallback(
    (id: string) => {
      updateTask(id, (task) => {
        if (task.status !== "Failed") return task;
        return appendTaskLog(
          {
            ...task,
            status: "Retrying",
            progress: 0,
            finishedAt: undefined,
            outputStatus: "Pending",
          },
          "Retry scheduled"
        );
      });

      window.setTimeout(() => {
        updateTask(id, (task) => {
          if (task.status !== "Retrying") return task;
          return appendTaskLog(
            {
              ...task,
              status: "Running",
              startedAt: new Date().toISOString(),
              resourceUsage: {
                ...task.resourceUsage,
                gpu: 55,
                vram: 42,
                cpu: 30,
                memory: 40,
              },
            },
            "Retry started — reloading configuration"
          );
        });
      }, 1500);
    },
    [updateTask]
  );

  const cloneTask = useCallback(
    (id: string) => {
      const source = tasks.find((t) => t.id === id);
      if (!source) return;
      const clone: AITask = {
        ...source,
        id: generateTaskId(),
        name: `${source.name} (copy)`,
        status: "Draft",
        progress: 0,
        createdAt: new Date().toISOString(),
        startedAt: undefined,
        finishedAt: undefined,
        durationMs: 0,
        outputStatus: "None",
        logs: [{ time: formatLogTime(), message: "Cloned from parent task" }],
        artifacts: [],
        timeline: buildDefaultTimeline(),
      };
      setTasks((prev) => [clone, ...prev]);
      appendExperimentActivity(
        source.experimentId,
        "task_created",
        `Task cloned: ${clone.name}`
      );
    },
    [appendExperimentActivity, tasks]
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setSelectedTaskId((current) => (current === id ? null : current));
  }, []);

  const createExperiment = useCallback((input: CreateExperimentInput) => {
    const id = generateExperimentId();
    const now = new Date().toISOString();
    const experiment: Experiment = {
      id,
      name: input.name,
      description: input.description,
      objective: input.objective,
      status: input.status === "Archived" ? "Draft" : input.status,
      owner: input.owner,
      baseModel: input.baseModel,
      dataset: input.dataset,
      successMetric: input.successMetric,
      evaluationThreshold: input.evaluationThreshold,
      bestScore: 0,
      tags: input.tags,
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
      activityHistory: [
        {
          id: generateActivityId(),
          experimentId: id,
          type: "created",
          message: "Experiment created",
          createdAt: now,
        },
      ],
    };
    setExperiments((prev) => [experiment, ...prev]);
    setIsCreateExperimentOpen(false);
    return id;
  }, []);

  const updateExperiment = useCallback(
    (id: string, input: Partial<CreateExperimentInput>) => {
      const now = new Date().toISOString();
      setExperiments((prev) =>
        prev.map((exp) =>
          exp.id === id
            ? {
                ...exp,
                ...input,
                updatedAt: now,
                activityHistory: [
                  {
                    id: generateActivityId(),
                    experimentId: id,
                    type: "updated",
                    message: "Experiment updated",
                    createdAt: now,
                  },
                  ...exp.activityHistory,
                ],
              }
            : exp
        )
      );
      setIsEditExperimentOpen(false);
    },
    []
  );

  const changeExperimentStatus = useCallback(
    (id: string, status: Experiment["status"]) => {
      const now = new Date().toISOString();
      setExperiments((prev) =>
        prev.map((exp) =>
          exp.id === id
            ? {
                ...exp,
                status,
                updatedAt: now,
                activityHistory: [
                  {
                    id: generateActivityId(),
                    experimentId: id,
                    type: "status_changed",
                    message: `Status changed to ${status}`,
                    createdAt: now,
                  },
                  ...exp.activityHistory,
                ],
              }
            : exp
        )
      );
    },
    []
  );

  const cloneExperiment = useCallback((id: string) => {
    const source = experiments.find((e) => e.id === id);
    if (!source) return;
    const newId = generateExperimentId();
    const now = new Date().toISOString();
    const clone: Experiment = {
      ...source,
      id: newId,
      name: `${source.name} (copy)`,
      status: "Draft",
      bestScore: 0,
      createdAt: now,
      updatedAt: now,
      activityHistory: [
        {
          id: generateActivityId(),
          experimentId: newId,
          type: "created",
          message: "Experiment cloned",
          createdAt: now,
        },
      ],
    };
    setExperiments((prev) => [clone, ...prev]);
  }, [experiments]);

  const archiveExperiment = useCallback((id: string) => {
    changeExperimentStatus(id, "Archived");
  }, [changeExperimentStatus]);

  const deleteExperiment = useCallback(
    (id: string) => {
      setExperiments((prev) => prev.filter((e) => e.id !== id));
      setTasks((prev) =>
        prev.map((t) =>
          t.experimentId === id
            ? {
                ...t,
                experimentId: "unlinked",
                experimentName: "Unlinked experiment",
              }
            : t
        )
      );
      setDeleteExperimentTargetId(null);
      if (selectedExperimentId === id) setSelectedExperimentId(null);
    },
    [selectedExperimentId]
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.status !== "Running" && task.status !== "Retrying") return task;

          const increment = 1 + Math.floor(Math.random() * 3);
          const nextProgress = Math.min(100, task.progress + increment);

          if (nextProgress >= 100) {
            const completed = completeTask({ ...task, progress: nextProgress });
            appendExperimentActivity(
              task.experimentId,
              "task_completed",
              `Task completed: ${task.name}`
            );
            return completed;
          }

          const tokensDelta = Math.floor(8000 + Math.random() * 12000);
          const milestone =
            nextProgress % 20 === 0 && nextProgress > task.progress
              ? appendTaskLog(task, `Epoch checkpoint — ${nextProgress}% complete`)
              : task;

          return {
            ...milestone,
            progress: nextProgress,
            durationMs: task.startedAt
              ? Date.now() - new Date(task.startedAt).getTime()
              : task.durationMs,
            resourceUsage: {
              ...task.resourceUsage,
              gpu: Math.min(98, task.resourceUsage.gpu + (Math.random() > 0.7 ? 2 : -1)),
              vram: Math.min(95, task.resourceUsage.vram + (Math.random() > 0.6 ? 1 : 0)),
              tokensProcessed: task.resourceUsage.tokensProcessed + tokensDelta,
              estimatedCost: Number(
                (task.resourceUsage.estimatedCost + tokensDelta * 0.000002).toFixed(2)
              ),
            },
          };
        })
      );
    }, 1200);

    return () => window.clearInterval(interval);
  }, [appendExperimentActivity]);

  const value: LlmOpsContextValue = {
    tasks,
    experiments,
    getExperimentById,
    taskFilters,
    setTaskFilters,
    resetTaskFilters: () => setTaskFilters(defaultTaskFilters),
    filteredTasks,
    selectedTaskId,
    setSelectedTaskId,
    selectedTask,
    isCreateTaskOpen,
    createTaskPresetExperimentId,
    openCreateTask,
    closeCreateTask,
    createTask,
    startTask,
    pauseTask,
    stopTask,
    retryTask,
    cloneTask,
    deleteTask,
    experimentFilters,
    setExperimentFilters,
    resetExperimentFilters: () => setExperimentFilters(defaultExperimentFilters),
    filteredExperiments,
    selectedExperimentId,
    setSelectedExperimentId,
    selectedExperiment,
    isCreateExperimentOpen,
    setIsCreateExperimentOpen,
    isEditExperimentOpen,
    setIsEditExperimentOpen,
    deleteExperimentTargetId,
    setDeleteExperimentTargetId,
    createExperiment,
    updateExperiment,
    cloneExperiment,
    archiveExperiment,
    deleteExperiment,
    changeExperimentStatus,
    appendExperimentActivity,
  };

  return <LlmOpsContext.Provider value={value}>{children}</LlmOpsContext.Provider>;
}

export function useLlmOps() {
  const ctx = useContext(LlmOpsContext);
  if (!ctx) {
    throw new Error("useLlmOps must be used within LlmOpsProvider");
  }
  return ctx;
}
