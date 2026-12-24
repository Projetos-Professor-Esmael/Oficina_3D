
if (typeof gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded !== "undefined") {
  gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.registeredGdjsCallbacks.forEach(callback =>
    gdjs._unregisterCallback(callback)
  );
}

gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded = {};
gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.idToCallbackMap = new Map();


gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.userFunc0xd6b648 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
class PointerLockHandler {
    movementX = 0;
    movementY = 0;
    retried = false;
    hasBeenLocked = false;
    usesPromises = false;
    /** The browser refuses to lock the pointer for good (in a sandboxed frame, for example). */
    unavailable = false;
    /**
     * @type {gdjs.RuntimeGame}
     */
    game;

    /**
     * @param {gdjs.RuntimeGame} game
     */
    constructor(game) {
        this.game = game;
        const canvas = game.getRenderer().getCanvas();
        this.unavailable = !canvas || !canvas.requestPointerLock;

        canvas.addEventListener("pointermove", event => {
            if (!!document.pointerLockElement) {
                this.movementX += event.movementX || 0;
                this.movementY += event.movementY || 0;
            }
        }, false);

        document.addEventListener("pointerlockchange", () => {
            if (!document.pointerLockElement) return;
            this.hasBeenLocked = true;
            this.unavailable = false;
        });

        // Browsers that do not return a promise only tell about a refusal with this event: refused twice in a
        // row before ever giving the lock, it is taken as unavailable.
        document.addEventListener("pointerlockerror", () => {
            if (this.usesPromises) return;
            if (!this.retried) {
                this.retried = true;
                canvas.requestPointerLock();
            } else if (!this.hasBeenLocked) {
                this.unavailable = true;
            }
        });
    }

    requestPointerLock() {
        const canvas = this.game.getRenderer().getCanvas();
        if (!canvas.requestPointerLock || document.pointerLockElement) return;
        this.retried = false;
        this.request(canvas, { unadjustedMovement: true });
    }

    request(canvas, options) {
        let request;
        try {
            request = canvas.requestPointerLock(options);
        } catch (error) {
            this.onRequestFailed(canvas, error);
            return;
        }
        this.usesPromises = !!(request && request.catch);
        if (this.usesPromises) request.catch(error => this.onRequestFailed(canvas, error));
    }

    onRequestFailed(canvas, error) {
        const name = error && error.name;
        if (name === "NotSupportedError" && !this.retried) {
            // The unadjusted movement is not supported on every platform.
            this.retried = true;
            this.request(canvas, undefined);
        } else if (name === "SecurityError" || name === "WrongDocumentError") {
            // A frame that is not allowed to lock the pointer (a sandboxed iframe, like embedded players).
            // Other refusals (no user gesture yet, just after leaving the lock) are temporary.
            this.unavailable = true;
        }
    }

    exitPointerLock() {
        if (document.exitPointerLock) {
            document.exitPointerLock();
        }
    }

    isPointerLocked() {
        return !!document.pointerLockElement;
    }

    resetMovement() {
        this.movementX = 0;
        this.movementY = 0;
    }
};

gdjs._MousePointerLockExtension = { handler: new PointerLockHandler(runtimeScene.getGame()) };

};
gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.userFunc0xd6b648(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.func = function(runtimeScene, parentEventsFunctionContext) {
let scopeInstanceContainer = null;
var eventsFunctionContext = {
  _objectsMap: {
},
  _objectArraysMap: {
},
  _behaviorNamesMap: {
},
  globalVariablesForExtension: runtimeScene.getGame().getVariablesForExtension("MousePointerLock"),
  sceneVariablesForExtension: runtimeScene.getScene().getVariablesForExtension("MousePointerLock"),
  localVariables: [],
  getObjects: function(objectName) {
    return eventsFunctionContext._objectArraysMap[objectName] || [];
  },
  getObjectsLists: function(objectName) {
    return eventsFunctionContext._objectsMap[objectName] || null;
  },
  getBehaviorName: function(behaviorName) {
    return eventsFunctionContext._behaviorNamesMap[behaviorName] || behaviorName;
  },
  createObject: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    if (objectsList) {
      const object = parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
        parentEventsFunctionContext.createObject(objectsList.firstKey()) :
        runtimeScene.createObject(objectsList.firstKey());
      if (object) {
        objectsList.get(objectsList.firstKey()).push(object);
        if (!(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName))) {
          eventsFunctionContext._objectArraysMap[objectName].push(object);
        }
      }
      return object;
    }
    return null;
  },
  getInstancesCountOnScene: function(objectName) {
    const objectsList = eventsFunctionContext._objectsMap[objectName];
    let count = 0;
    if (objectsList) {
      for(const objectName in objectsList.items)
        count += parentEventsFunctionContext && !(scopeInstanceContainer && scopeInstanceContainer.isObjectRegistered(objectName)) ?
parentEventsFunctionContext.getInstancesCountOnScene(objectName) :
        runtimeScene.getInstancesCountOnScene(objectName);
    }
    return count;
  },
  getLayer: function(layerName) {
    return runtimeScene.getLayer(layerName);
  },
  getArgument: function(argName) {
    return "";
  },
  getOnceTriggers: function() { return runtimeScene.getOnceTriggers(); }
};


gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.eventsList0(runtimeScene, eventsFunctionContext);


return;
}

gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.registeredGdjsCallbacks = [];
gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.registeredGdjsCallbacks.push((runtimeScene) => {
    gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.func(runtimeScene, runtimeScene);
})
gdjs.registerFirstRuntimeSceneLoadedCallback(gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.registeredGdjsCallbacks[gdjs.evtsExt__MousePointerLock__onFirstSceneLoaded.registeredGdjsCallbacks.length - 1]);
