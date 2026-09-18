sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/ui/core/format/NumberFormat",
    "sap/m/MessageToast",
    "sap/m/UploadCollectionParameter",
    "sap/m/upload/Uploader",
    "zfurnireimappr/model/formatter",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageBox, NumberFormat, MessageToast, UploadCollectionParameter, Uploader, formatter) {
        "use strict";
        var
            that,
            ReqText,
            sReqText,
            oHisModel,
            oDataModel,
            oTitle,
            sPernr;

        return Controller.extend("zfurnireimappr.controller.overView", {
            onInit: function () {
                that = this;
                this.getOwnerComponent().getRouter().getRoute("overView").attachPatternMatched(this.onObjectMatched, this);
            },

            onObjectMatched: function () {
                // URL Restrictions for out of BOM Network
                var url = window.location.href.split('#')[0];
                if ((sap.ui.Device.system.phone) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.phone) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("testbomhrms.bankofmaharashtra.bank.in")) || (sap.ui.Device.system.desktop) && (url.includes("bomstaffhrms.bankofmaharashtra.bank.in"))) {
                    sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
                        title: "Error",
                    });
                    return;
                }
                // this.getView().byId("ObjectPageLayout").setSelectedSection("application-zfurreimapp-display-component---overView--idRmList"); // To show the first tile selected when navigated back....

                oDataModel = new JSONModel([]);
                this.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setSizeLimit("10000");

                oHisModel = new JSONModel([]);
                this.getView().setModel(oHisModel, "oHisModel");
                oHisModel.setSizeLimit("10000");

                if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    if (fnGetuser !== 'DEFAULT_USER') {
                        sPernr = fnGetuser.substr(1, fnGetuser.length);
                    } else
                        // sPernr = "13907"; //1st level
                    // sPernr = "22937"; //2nd level
                    // sPernr = "22928"; //2nd level
                    sPernr = "23048"; //2nd level

                }
                else {
                    // sPernr = "28332"; //1st level
                    // sPernr = "22937"; //2nd level
                    // sPernr = "22928"; //2nd level
                    // sPernr = "21399"; //2nd level

                }

                this.getView().getModel("oGlobalModel").setProperty("/Tab", ''); //Setting empty for visibility
                this.onChangeSection();
                // this._fnHistoryList();
            },

            onChangeSection: function () {

                var sTab,
                    oTab = that.getView().byId("ObjectPageLayout").getSelectedSection();

                oTitle = ""; //Flag for validations in Update List Items

                // oTitle = oEvent.mParameters.section.mProperties.title;

                if (oTab) {
                    if (oTab.includes("idRmList")) {
                        sTab = "R";
                        that._fnHistoryList(sTab);
                    }
                    if (oTab.includes("idUpList")) {
                        sTab = "U";
                        oTitle = "UPDATE PAYMENT LIST"
                        that._fnHistoryList(sTab);
                    }

                    if (oTab.includes("idHiList")) {
                        sTab = "H";
                        that._fnHistoryList(sTab);
                    }
                } else {
                    that._fnHistoryList(sTab);
                }

                that.getView().getModel("oGlobalModel").setProperty("/Tab", oTitle);
            },

            // History List Call
            _fnHistoryList: function (sTab) {
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show(0);

                if (sTab === undefined) {
                    sTab = "";
                }
                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',Tab='" + sTab + "')", {
                    urlParameters: {
                        "$expand": "List"
                    },
                    success: (that._fGetHistorySuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            // History Success Call  
         _fGetHistorySuccess: function (oData) {
    sap.ui.core.BusyIndicator.hide();
    that.getView().getModel("oDataModel").setData(oData);
    that.getView().getModel("oHisModel").setData(oData.List.results);
},

            fnSearch: function () {
                //Over view table search
                var oFilter = [], aFilter1 = [];
                oFilter = new Filter({
                    filters: []
                });

                // Request Id 
                var searchField1 = this.getView().byId("idReqID");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Reqid", FilterOperator.Contains, searchField1.getValue()));
                }
                // Request Id (Update)
                var searchField1 = this.getView().byId("idReqID2");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Reqid", FilterOperator.Contains, searchField1.getValue()));
                }
                // Request Id (History)
                var searchField1 = this.getView().byId("idReqID3");
                if (searchField1.getValue() != "") {
                    oFilter.aFilters.push(new Filter("Reqid", FilterOperator.Contains, searchField1.getValue()));
                }

                // Claim Status 
                var searchField3 = this.getView().byId("idStatusTp").getSelectedKeys();
                if (searchField3.length > 0) {
                    for (let i = 0; i < searchField3.length; i++) {
                        oFilter.aFilters.push(new Filter("ClaimStatus", FilterOperator.Contains, searchField3[i]));
                    }
                }
                // Claim Status (Update)
                var searchField3 = this.getView().byId("idStatusTp2").getSelectedKeys();
                if (searchField3.length > 0) {
                    for (let i = 0; i < searchField3.length; i++) {
                        oFilter.aFilters.push(new Filter("ClaimStatus", FilterOperator.Contains, searchField3[i]));
                    }
                }
                // Claim Status (History)
                var searchField3 = this.getView().byId("idStatusTp3").getSelectedKeys();
                if (searchField3.length > 0) {
                    for (let i = 0; i < searchField3.length; i++) {
                        oFilter.aFilters.push(new Filter("ClaimStatus", FilterOperator.Contains, searchField3[i]));
                    }
                }

                // Application Type
                var searchField6 = this.getView().byId("idAppTp").getSelectedKeys();
                if (searchField6.length > 0) {
                    for (let i = 0; i < searchField6.length; i++) {
                        oFilter.aFilters.push(new Filter("ReqType", FilterOperator.Contains, searchField6[i]));
                    }
                }
                // Application Type (Update)
                var searchField6 = this.getView().byId("idAppTp2").getSelectedKeys();
                if (searchField6.length > 0) {
                    for (let i = 0; i < searchField6.length; i++) {
                        oFilter.aFilters.push(new Filter("ReqType", FilterOperator.Contains, searchField6[i]));
                    }
                }
                // Application Type (History)
                var searchField6 = this.getView().byId("idAppTp3").getSelectedKeys();
                if (searchField6.length > 0) {
                    for (let i = 0; i < searchField6.length; i++) {
                        oFilter.aFilters.push(new Filter("ReqType", FilterOperator.Contains, searchField6[i]));
                    }
                }

                // filter binding
                var oList = this.getView().byId("idTable");
                var oBinding = oList.getBinding("items");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);
                }

                // filter binding (Update)
                var oList = this.getView().byId("idTable2");
                var oBinding = oList.getBinding("items");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);
                }

                // filter binding (History)
                var oList = this.getView().byId("idTable3");
                var oBinding = oList.getBinding("items");
                if (oFilter.aFilters.length > 0) {
                    oBinding.filter(oFilter.aFilters, false);
                } else {
                    oBinding.filter(aFilter1);
                }
            },


            //Error call fn
            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                try {
                    if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                    } else {
                        sMsg = oData.responseText;
                    }
                } catch (error) {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            // onPressReq: function (oEvent) {
            //     

            //     ReqText = oEvent.getParameters().listItem.getProperty('text');
            //     var GetCall = true;
            //     if (ReqText.includes('Bill')) {
            //         sReqText = "BR"
            //         this.getOwnerComponent().getRouter().navTo("commonView", {
            //             RequestText: sReqText,
            //             Reqid: '',
            //             GetCall: GetCall,
            //         });
            //     }
            //     else if (ReqText.includes('His')) {
            //         sReqText = "HD"
            //         this.getOwnerComponent().getRouter().navTo("requestView", {
            //             RequestText: sReqText,
            //             Reqid: '',
            //             Pernr: '',
            //         });
            //     }
            //     else if (ReqText.includes('Quot')) {
            //         sReqText = "QU"
            //         this.getOwnerComponent().getRouter().navTo("commonView", {
            //             RequestText: sReqText,
            //             Reqid: '',
            //             GetCall: GetCall,
            //         });
            //     }
            //     else if (ReqText.includes('Rest')) {
            //         sReqText = "DR"
            //         this.getOwnerComponent().getRouter().navTo("commonView", {
            //             RequestText: sReqText,
            //             Reqid: '',
            //             GetCall: GetCall,
            //         });
            //     }
            //     else if (ReqText.includes('VRS')) {
            //         sReqText = "VRS"
            //         this.getOwnerComponent().getRouter().navTo("commonView", {
            //             RequestText: sReqText,
            //             Reqid: '',
            //             GetCall: GetCall,
            //         });
            //     }
            // },

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            // History Navigation to Common View/Request View
            onDisplayCase: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oHisModel").getObject();
                var GetCall = false;
                this.getView().getModel("oGlobalModel").setProperty("/Reqid", obj.Reqid);
                // this.getView().getModel("oGlobalModel").setProperty("/Pernr", obj.Pernr);
                var CaseId = obj.Reqid;
                var Pernr = obj.Pernr;
                var sReqText = obj.ReqType;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                }
                if (sReqText === 'HD') {
                    this.getOwnerComponent().getRouter().navTo("requestView", {
                        RequestText: sReqText,
                        Reqid: CaseId,
                        Pernr: Pernr,
                    });
                } else {
                    this.getOwnerComponent().getRouter().navTo("commonView", {
                        RequestText: sReqText,
                        Reqid: CaseId,
                        Pernr: Pernr,
                        GetCall: GetCall,
                    });
                }
            }
        });
    });
