"use strict";
/*
 * Copyright 2020 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
Object.defineProperty(exports, "__esModule", { value: true });
const spinal_env_viewer_graph_service_1 = require("spinal-env-viewer-graph-service");
const constants_1 = require("./constants");
const spinal_core_connectorjs_type_1 = require("spinal-core-connectorjs_type");
const childrenIds_1 = require("./childrenIds");
class SpinalCategory {
    constructor() {
        this.CATEGORY_TYPE = constants_1.CATEGORY_TYPE;
        this.CONTEXT_TO_CATEGORY_RELATION = constants_1.CONTEXT_TO_CATEGORY_RELATION;
    }
    async addCategory(contextId, categoryName, iconName) {
        const categoryFound = await this._categoryNameExist(contextId, categoryName);
        if (categoryFound) {
            return spinal_env_viewer_graph_service_1.SpinalGraphService.getRealNode(categoryFound.id.get());
        }
        let info = {
            name: categoryName,
            type: this.CATEGORY_TYPE,
            icon: iconName,
        };
        let childId = spinal_env_viewer_graph_service_1.SpinalGraphService.createNode(info, new spinal_core_connectorjs_type_1.Model({
            name: categoryName,
        }));
        return spinal_env_viewer_graph_service_1.SpinalGraphService.addChildInContext(contextId, childId, contextId, this.CONTEXT_TO_CATEGORY_RELATION, spinal_env_viewer_graph_service_1.SPINAL_RELATION_PTR_LST_TYPE);
    }
    async getCategories(nodeId) {
        let nodeInfo = spinal_env_viewer_graph_service_1.SpinalGraphService.getInfo(nodeId);
        if (this._isCategory(nodeInfo.type.get())) {
            return Promise.resolve([nodeInfo]);
        }
        else if (this._isContext(nodeInfo.type.get())) {
            return spinal_env_viewer_graph_service_1.SpinalGraphService.getChildren(nodeId, [
                this.CONTEXT_TO_CATEGORY_RELATION,
            ]);
        }
        else {
            const refs = await this._getRelationRefs(nodeId);
            let promises = refs.map((node) => {
                return node.parent.load();
            });
            const parents = await Promise.all(promises);
            return parents.map((el) => {
                return spinal_env_viewer_graph_service_1.SpinalGraphService.getInfo(el.getId().get());
            });
        }
    }
    async elementIsInCategorie(categoryId, elementId) {
        const realNode = spinal_env_viewer_graph_service_1.SpinalGraphService.getRealNode(categoryId);
        const children = await realNode.getChildren([constants_1.CATEGORY_TO_GROUP_RELATION]);
        // (a group past 256 elements does not list them with its node on a converted hub: asked to the hub)
        let itemFound;
        for (const child of children) {
            if ((await (0, childrenIds_1.childrenIdsOf)(child)).indexOf(elementId) !== -1) {
                itemFound = child;
                break;
            }
        }
        if (itemFound) {
            spinal_env_viewer_graph_service_1.SpinalGraphService._addNode(itemFound);
            return spinal_env_viewer_graph_service_1.SpinalGraphService.getInfo(itemFound.getId().get());
        }
        return undefined;
    }
    async updateCategory(categoryId, newInfo) {
        let realNode = spinal_env_viewer_graph_service_1.SpinalGraphService.getRealNode(categoryId);
        for (const key in newInfo) {
            if (newInfo.hasOwnProperty(key)) {
                const value = newInfo[key];
                if (realNode.info[key]) {
                    realNode.info[key].set(value);
                }
                else {
                    realNode.info.add_attr({
                        [key]: value,
                    });
                }
            }
        }
        return realNode;
    }
    async deleteCategoryFromGraph(categoryId, spinalGroup) {
        const groups = await spinalGroup.getGroups(categoryId);
        for (const group of groups) {
            await spinalGroup.deleteGroupFromGraph(group.id.get());
        }
        await spinal_env_viewer_graph_service_1.SpinalGraphService.removeFromGraph(categoryId);
    }
    ////////////////////////////////////////////////////////////////////
    //                      PRIVATES                                  //
    ////////////////////////////////////////////////////////////////////
    _isCategory(type) {
        return type === this.CATEGORY_TYPE;
    }
    _isContext(type) {
        const values = Object.values(constants_1.OLD_CONTEXTS_TYPES);
        if (values.indexOf(type) !== -1)
            return true;
        return /GroupContext$/.test(type);
    }
    _getRelationRefs(nodeId) {
        let relationRefPromises = [];
        let node = spinal_env_viewer_graph_service_1.SpinalGraphService.getRealNode(nodeId);
        let relationList = node.parents[`groupHas${node.getType().get()}`];
        if (relationList) {
            for (let i = 0; i < relationList.length; i++) {
                const element = relationList[i];
                relationRefPromises.push(element.load());
            }
        }
        return Promise.all(relationRefPromises);
    }
    async _categoryNameExist(nodeId, categoryName) {
        const categories = await this.getCategories(nodeId);
        for (const category of categories) {
            const name = category.name.get();
            if (name === categoryName)
                return category;
        }
        return undefined;
    }
}
exports.default = SpinalCategory;
//# sourceMappingURL=SpinalCategory.js.map