
<template>
  <div>
    <div class="auth-container">
      <template v-if="beverageStore.user">
        <p>
          Signed in as:
          {{ beverageStore.user.displayName || beverageStore.user.email }}
        </p>
        <button @click="logout">Sign Out</button>
      </template>

      <button v-else @click="withGoogle">
        Sign in with Google
      </button>
    </div>

    <p v-if="message">{{ message }}</p>

    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />

    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>

    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>

    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>

    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>

    <input
      type="text"
      placeholder="Beverage Name"
      v-model="beverageStore.currentName"
    />

    <button
      :disabled="!beverageStore.user"
      @click="makeBeverage"
    >
      🍺 Make Beverage
    </button>
  </div>

  <div
    id="beverage-container"
    style="margin-top: 20px"
    v-if="beverageStore.user && beverageStore.beverages.length > 0"
  >
    <h3>Saved Beverages</h3>

    <ul>
      <li v-for="b in beverageStore.beverages" :key="b.id">
        <label>
          <input
            type="radio"
            name="saved-beverages"
            :checked="beverageStore.currentBeverage?.id === b.id"
            @change="beverageStore.showBeverage(b)"
          />
          {{ b.name }}
        </label>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { auth } from "./firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const beverageStore = useBeverageStore();
const message = ref("");

const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
  beverageStore.setUser(user);
});

onUnmounted(() => {
  unsubscribeAuth();
  beverageStore.setUser(null);
});

async function withGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    message.value = "Signed in successfully!";
  } catch (error) {
    message.value =
      error instanceof Error ? error.message : "Sign-in failed.";
  }
}

async function logout() {
  try {
    await signOut(auth);
    message.value = "Signed out successfully!";
  } catch (error) {
    message.value =
      error instanceof Error ? error.message : "Sign-out failed.";
  }
}

async function makeBeverage() {
  message.value = await beverageStore.makeBeverage();
}
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}

ul {
  list-style: none;
}

.auth-container {
  margin-bottom: 20px;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
