
import type { User } from "firebase/auth";
import { defineStore } from "pinia";
import type {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  setDoc,
  doc,
  type Unsubscribe,
} from "firebase/firestore";

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
    unsubscribe: null as Unsubscribe | null,
  }),

  actions: {
    async init() {
      const basesSnapshot = await getDocs(collection(db, "bases"));
      this.bases = basesSnapshot.docs.map(
        (doc) => doc.data() as BaseBeverageType
      );

      const creamersSnapshot = await getDocs(collection(db, "creamers"));
      this.creamers = creamersSnapshot.docs.map(
        (doc) => doc.data() as CreamerType
      );

      const syrupsSnapshot = await getDocs(collection(db, "syrups"));
      this.syrups = syrupsSnapshot.docs.map(
        (doc) => doc.data() as SyrupType
      );

      this.currentBase = this.bases[0] ?? null;
      this.currentCreamer = this.creamers[0] ?? null;
      this.currentSyrup = this.syrups[0] ?? null;
    },

    setUser(user: User | null) {
      if (this.unsubscribe) {
        this.unsubscribe();
        this.unsubscribe = null;
      }

      this.user = user;
      this.beverages = [];
      this.currentBeverage = null;

      if (!user) {
        return;
      }

      const beverageQuery = query(
        collection(db, "beverages"),
        where("userId", "==", user.uid)
      );

      this.unsubscribe = onSnapshot(beverageQuery, (snapshot) => {
        this.beverages = snapshot.docs.map(
          (doc) => doc.data() as BeverageType
        );

        this.currentBeverage =
          this.beverages.find(
            (beverage) => beverage.id === this.currentBeverage?.id
          ) ?? this.beverages[0] ?? null;
      });
    },

async makeBeverage() {
  if (!this.user) {
    return "No user logged in, please sign in first.";
  }

  if (
    !this.currentName.trim() ||
    !this.currentTemp ||
    !this.currentBase ||
    !this.currentSyrup ||
    !this.currentCreamer
  ) {
    return "Please complete all beverage options and the name before making a beverage.";
  }

  const beverageRef = doc(collection(db, "beverages"));

  const beverage: BeverageType = {
    id: beverageRef.id,
    userId: this.user.uid,
    name: this.currentName.trim(),
    temp: this.currentTemp,
    base: this.currentBase,
    syrup: this.currentSyrup,
    creamer: this.currentCreamer,
  };

  try {
    await setDoc(beverageRef, beverage);

    if (this.user?.uid === beverage.userId) {
      if (!this.beverages.some((b) => b.id === beverage.id)) {
        this.beverages.push(beverage);
      }

      this.currentBeverage = beverage;
    }

    return `Beverage ${beverage.name} made successfully!`;
  } catch (error) {
    console.error(error);
    return "Failed to save beverage. Please try again.";
  }
},

showBeverage(beverage: BeverageType) {
  if (!this.user || beverage.userId !== this.user.uid) {
    return;
  }

  this.currentBeverage = beverage;
  this.currentName = beverage.name;
  this.currentTemp = beverage.temp;
  this.currentBase = beverage.base;
  this.currentSyrup = beverage.syrup;
  this.currentCreamer = beverage.creamer;
},
  },
});
