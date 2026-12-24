
if (typeof gdjs.evtsExt__MousePointerLock__onSceneLoaded !== "undefined") {
  gdjs.evtsExt__MousePointerLock__onSceneLoaded.registeredGdjsCallbacks.forEach(callback =>
    gdjs._unregisterCallback(callback)
  );
}

gdjs.evtsExt__MousePointerLock__onSceneLoaded = {};
gdjs.evtsExt__MousePointerLock__onSceneLoaded.idToCallbackMap = new Map();


gdjs.evtsExt__MousePointerLock__onSceneLoaded.userFunc0x1229e30 = function GDJSInlineCode(runtimeScene, eventsFunctionContext) {
"use strict";
const extensionVariables = runtimeScene.getVariablesForExtension("MousePointerLock");
if (extensionVariables) {
  extensionVariables.get("TouchId").disableSynchronization();
  extensionVariables.get("OldX").disableSynchronization();
  extensionVariables.get("OldY").disableSynchronization();
  extensionVariables.get("TouchSpeedFactor").disableSynchronization();
  extensionVariables.get("IsFollowingTouch").disableSynchronization();
}
};
gdjs.evtsExt__MousePointerLock__onSceneLoaded.eventsList0 = function(runtimeScene, eventsFunctionContext) {

{


gdjs.evtsExt__MousePointerLock__onSceneLoaded.userFunc0x1229e30(runtimeScene, eventsFunctionContext);

}


};

gdjs.evtsExt__MousePointerLock__onSceneLoaded.func = function(runtimeScene, parentEventsFunctionContext) {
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


gdjs.evtsExt__MousePointerLock__onSceneLoaded.eventsList0(runtimeScene, eventsFunctionContext);


return;
}

gdjs.evtsExt__MousePointerLock__onSceneLoaded.registeredGdjsCallbacks = [];
gdjs.evtsExt__MousePointerLock__onSceneLoaded.registeredGdjsCallbacks.push((runtimeScene) => {
    gdjs.evtsExt__MousePointerLock__onSceneLoaded.func(runtimeScene, runtimeScene);
})
gdjs.registerRuntimeSceneLoadedCallback(gdjs.evtsExt__MousePointerLock__onSceneLoaded.registeredGdjsCallbacks[gdjs.evtsExt__MousePointerLock__onSceneLoaded.registeredGdjsCallbacks.length - 1]);
