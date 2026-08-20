sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/UploadCollectionParameter"

    
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, JSONModel, Filter, FilterOperator, MessageBox, UploadCollectionParameter) {
        "use strict";
        var that,QueueRefNo, AdminRefNo,oDataModel, ifOfficer, CaseId, sCaseId, Uprn, sUprn, Pfid, CaseStatus, DecisionFlag, PartA_B, AttachModel1, AttachModel2, AttachModel3, AttachModel4, AttachModel5, AttachModel6, AttachModel7, AttachModel8, attData, mandtDOL, mandtClosureDate, mandtClosurComment, compBtn;
        return Controller.extend("zmdmcell.controller.FSA.fsaView", {
            onInit: function () {
                this.getOwnerComponent().getRouter().getRoute("fsaView").attachPatternMatched(this.onObjectMatched, this);
                that = this;

            },

            onObjectMatched: function (oEvent) {

                sap.ui.core.BusyIndicator.show(0);

                ifOfficer = "";
                DecisionFlag = "";
                //Changes
                if (oEvent)
                    CaseId = (oEvent.getParameter('arguments').CaseId).toString();
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("-");
                    CaseId = CaseId.slice(0, index) + "/" + CaseId.slice(index + 1)
                }
                // CaseId1 = this.getView().getModel("oGlobalModel").getProperty("/CaseId");
                Uprn = (oEvent.getParameter('arguments').Uprn).toString();
                if (!Uprn) {
                    Uprn = "";
                } else {
                    Uprn = Uprn.split("-")[0] + "-" + Uprn.split("-")[1] + "/" + Uprn.split("-")[2] + "/" + Uprn.split("-")[3] + "/" + Uprn.split("-")[4] + "/" + Uprn.split("-")[5] + "/" + Uprn.split("-")[6] + "/" + Uprn.split("-")[7] + "-" + Uprn.split("-")[8];
                }
                Pfid = (oEvent.getParameter('arguments').Pfid).toString();
                CaseStatus = (oEvent.getParameter('arguments').CaseStatus).toString();

                this.getView().byId("idLblDOLissue").setRequired(false);

                //clearing Attachment
                // var oUploadCollection = this.getView().byId("UploadCollection");
                // oUploadCollection.removeAllItems();

                attData = { results: [] };

                this.getView().getModel("oGlobalModel").setProperty("/MemorandomOFSOD", false);
                this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", false);
                this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", false);
                this.getView().getModel("oGlobalModel").setProperty("/Notice3", false);
                this.getView().getModel("oGlobalModel").setProperty("/AW12E", false);
                this.getView().getModel("oGlobalModel").setProperty("/AW12F", false);
                this.getView().getModel("oGlobalModel").setProperty("/Order3", false);


                // this.getView().byId("UploadCollection").removeAllItems();

                // this.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                // this.getView().getModel("oGlobalModel").setProperty("/causAction", false);
                //  this.getView().getModel("oGlobalModel").setProperty("/Notice", false);
                //  this.getView().getModel("oGlobalModel").setProperty("/FSApproval", false);

                this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);

                var date = new Date(); //new Date('2022', '1', '27')
                this.getView().getModel("oGlobalModel").setProperty("/minDateMonthYr", new Date('1900', '01', '01'));
                this.getView().getModel("oGlobalModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                if(CaseStatus=="Contemplated" ||CaseStatus == "Initiated" ||CaseStatus == "Abeyance"){
                    this.getView().getModel("oGlobalModel").setProperty("/editable", true);
                    this.getView().getModel("oGlobalModel").setProperty("/uploadButtonInvisible", false);
                    this.getView().byId("idSave").setVisible(true);
                    this.getView().byId("idCompleteA").setEnabled(true);
                    this.getView().byId("idComplete").setEnabled(true);
                }else{
                    this.getView().getModel("oGlobalModel").setProperty("/editable", false);
                    this.getView().getModel("oGlobalModel").setProperty("/uploadButtonInvisible", true);
                    this.getView().byId("idSave").setVisible(false);
                    this.getView().byId("idCompleteA").setVisible(false);
                    this.getView().byId("idComplete").setVisible(false);
                }

                this.getView().getModel("oGlobalModel").setProperty("/CaseId", CaseId);
                sCaseId = encodeURIComponent(CaseId.trim());


                this.getView().getModel("oGlobalModel").setProperty("/Uprn", Uprn);
                sUprn = encodeURIComponent(Uprn.trim());

                this.getView().getModel("oGlobalModel").setProperty("/Pfid", Pfid);
                this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", CaseStatus);

                var dropdownModelDecision = new sap.ui.model.json.JSONModel();
                dropdownModelDecision.setData([]);
                this.getView().setModel(dropdownModelDecision, "dropdownModelDecision");

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfid));
                // aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "PropertyType"));


                that.getView().getModel("FSA").read("/StageDecSearchSet", {
                    filters: aFilters,
                    success: function (oData) {

                        //    sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelDecision").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


                that.oDataFetch(sCaseId, sUprn, Pfid);

            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(false);
                this.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                this.getView().byId("idFull").setVisible(true);
                this.getView().byId("idExitFull").setVisible(false);
            },

            oDataFetch: function (sCaseId, sUprn, Pfid) {
                sap.ui.core.BusyIndicator.show(0);
                that.getView().getModel("FSA").read("/Stage1FormSet(CaseId='" + sCaseId + "',Uprn='" + sUprn + "',Pernr='" + Pfid + "')", {
                    success: (that.getCaseDetailsSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            getCaseDetailsSuccess: function (oData) {

                sap.ui.core.BusyIndicator.show();


                oDataModel = new sap.ui.model.json.JSONModel(oData);
                that.getView().setModel(oDataModel, "oDataModel");
                oDataModel.setDefaultBindingMode("TwoWay");

                that.getView().getModel("oDataModel").setData(oData);
                // that.getView().byId("idGrade").setText(": " + oData.CurrentGrade);
                that.getView().getModel("oGlobalModel").setProperty("/CurrentGrade", oData.CurrentGrade);
                that.getView().getModel("oGlobalModel").setProperty("/Name", oData.Name);
                that.getView().getModel("oGlobalModel").setProperty("/Position", oData.Position);
                QueueRefNo = oData.QueueRefNo;
                AdminRefNo = oData.AdminRefNo;

                // Fetch Attachments
                var index = CaseId.indexOf("/");
                var caseIdAtt = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1);
                var uprnAtt = Uprn.split("/")[0] + "-" + Uprn.split("/")[1] + "-" + Uprn.split("/")[2] + "-" + Uprn.split("/")[3] + "-" + Uprn.split("/")[4] + "-" + Uprn.split("/")[5] + "-" + Uprn.split("/")[6];

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("CaseId", sap.ui.model.FilterOperator.EQ, caseIdAtt));
                aFilters.push(new sap.ui.model.Filter("Uprn", sap.ui.model.FilterOperator.EQ, uprnAtt));
                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, Pfid));

                that.getView().getModel("FSA").read("/AttachmentSet", {
                    filters: aFilters,

                    success: function (oData) {
                        sap.ui.core.BusyIndicator.show();
                        var AttachModelData1 = { results: [] };
                        var AttachModelData2 = { results: [] };
                        var AttachModelData3 = { results: [] };
                        var AttachModelData4 = { results: [] };
                        var AttachModelData5 = { results: [] };
                        var AttachModelData6 = { results: [] };
                        var AttachModelData7 = { results: [] };
                        var AttachModelData8 = { results: [] };

                        AttachModel1 = new sap.ui.model.json.JSONModel();
                        AttachModel1.setData([]);
                        that.getView().setModel(AttachModel1, "AttachModel1");

                        AttachModel2 = new sap.ui.model.json.JSONModel();
                        AttachModel2.setData([]);
                        that.getView().setModel(AttachModel2, "AttachModel2");

                        AttachModel3 = new sap.ui.model.json.JSONModel();
                        AttachModel3.setData([]);
                        that.getView().setModel(AttachModel3, "AttachModel3");

                        AttachModel4 = new sap.ui.model.json.JSONModel();
                        AttachModel4.setData([]);
                        that.getView().setModel(AttachModel4, "AttachModel4");

                        AttachModel5 = new sap.ui.model.json.JSONModel();
                        AttachModel5.setData([]);
                        that.getView().setModel(AttachModel5, "AttachModel5");

                        AttachModel6 = new sap.ui.model.json.JSONModel();
                        AttachModel6.setData([]);
                        that.getView().setModel(AttachModel6, "AttachModel6");

                        AttachModel7 = new sap.ui.model.json.JSONModel();
                        AttachModel7.setData([]);
                        that.getView().setModel(AttachModel7, "AttachModel7");

                        AttachModel8 = new sap.ui.model.json.JSONModel();
                        AttachModel8.setData([]);
                        that.getView().setModel(AttachModel8, "AttachModel8");


                        // attData.results=oData.results;

                        //-----------UAT3

                        for (var i = 0; i < oData.results.length; i++) {
                            if (oData.results[i].PartA_B === "01") {
                                AttachModelData1.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel1").setData(AttachModelData1.results);
                            }
                            else if (oData.results[i].PartA_B === "02") {
                                AttachModelData2.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel2").setData(AttachModelData2.results);
                            }
                            else if (oData.results[i].PartA_B === "03") {
                                AttachModelData3.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel3").setData(AttachModelData3.results);
                            }
                            else if (oData.results[i].PartA_B === "04") {
                                AttachModelData4.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel4").setData(AttachModelData4.results);
                            }
                            else if (oData.results[i].PartA_B === "05") {
                                AttachModelData5.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel5").setData(AttachModelData5.results);
                            }
                            else if (oData.results[i].PartA_B === "06") {
                                AttachModelData6.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel6").setData(AttachModelData6.results);
                            }
                            else if (oData.results[i].PartA_B === "07") {
                                AttachModelData7.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel7").setData(AttachModelData7.results);
                            }
                            else if (oData.results[i].PartA_B === "08") {
                                AttachModelData8.results.push(oData.results[i]);
                                that.getView().getModel("AttachModel8").setData(AttachModelData8.results);
                            }
                        }

                        AttachModel1.refresh();
                        AttachModel1.updateBindings();

                        AttachModel2.refresh();
                        AttachModel2.updateBindings();

                        AttachModel3.refresh();
                        AttachModel3.updateBindings();

                        AttachModel4.refresh();
                        AttachModel4.updateBindings();

                        AttachModel5.refresh();
                        AttachModel5.updateBindings();

                        AttachModel6.refresh();
                        AttachModel6.updateBindings();

                        AttachModel7.refresh();
                        AttachModel7.updateBindings();

                        AttachModel8.refresh();
                        AttachModel8.updateBindings();


                        sap.ui.core.BusyIndicator.hide();


                    },
                    error: (that._fBackEndInvocationError)
                });

                //set Officer true based on the oData Value 
                if (oData.EmpType === "OF") {

                    // that.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                    that.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);
                    that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", false);
                    ifOfficer = "Yes";
                }

                if (oData.EmpType === "AS" || oData.EmpType === "AW") {
                    that.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                    that.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);
                    that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", true);
                    ifOfficer = "No";

                }
                if (oData.EmpType === "RO") {
                    // that.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                    that.getView().getModel("oGlobalModel").setProperty("/AwardStaff", false);
                    ifOfficer = "Yes";
                }

                that.onDecisionSelect();
                that.onCauseActionSelect();
                that.onNoticeSelect();
                that.onFSAppSelect();
                that.onChangeSOD();

                //  that.onAccptPunishSelect();
                that.handleFieldVisibility();
                that.setDisplayform(oData);
                //  that.onNoticeReplySelect();
                // that.onThirdNoticeSelect();



            },

            setDisplayform: function (oData) {
                var enble;

                if (oData.SecondStageFlag === true) {
                    enble = false;
                } else {
                    enble = true;
                }

                ["idCauseAction", "idIncidentDate", "idIssueDate", "idRemarks", "idNotice", "idNoticeDate", "idNoticeAckDate", "idNoticeStatus", "DisAut", "InvProSan",
                    "idAdviceDate", "idInptFS", "idDecisionDate", "idDecision", "idLetterIssueDate", "idClosureDate", "idColsureComment", "idFSApproval", "idVigiDate",
                    "idAppRecDate", "idReconDate", "idResentDate", "idFinalAppDate", "idRemarks2", "idnoticeDate", "idAckDate", "idNoticeReply", "idReplyDate", "idReplyRecDate",
                    "idAccept", "idRemarks10", "idnoticeDateF", "idAckDateF", "idNoticeReplyF", "idReplyDateF", "idReplyRecDateF", "idAcceptF", "idRemarks9", "idChrgSheetDate", "idSuppChrSheetDate",
                    "idCorCharSheetDate", "idRemarks3", "idAckChrSheet", "idAckSuppChrSheet", "idAckCorrCharSheet", "idRemarks4", "idAWSODDate", "idAccpt", "idRemarks40", "idMemoDate", "idSuppMemoDate", "idCorMemoDate",
                    "idRemarks5", "idAckMemoDate", "idAckSuppMemoDate", "idAckCorrMemo", "idRemarks6", "idCuseAction3",
                    "idIncidentDate3",
                    "idMemoOrderDate", "idAckmemoOrderDate", "idOrderStatus", "idRemarks8",
                    "sodSubmitted", "idMemoSODDate", "idRecSODDate", "idSelectAccpt", "idRemarks7", "idSelectInq"
                ].forEach(function (item) {
                    that.getView().byId(item).setEnabled(enble);
                });

                that.getView().byId("idSave").setEnabled(enble);
                that.getView().byId("idComplete").setEnabled(enble);

            },



            //------------25/10

            fnSetValueState: function (oEvent) {
                if ((oEvent.getSource().getValue) || (oEvent.getSource().getSelectedKey)) {
                    oEvent.getSource().setValueState("None");
                }
            },

            // fnNextLevelState: function (oEvent) {
            //     if (this.getView().byId("idSelectInq").getSelectedKey() === "" || this.getView().byId("idSelectInq").getSelectedKey() === null) {
            //         this.getView().byId("idCompleteA").setVisible(false);
            //     }
            //     else {
            //         this.getView().byId("idCompleteA").setVisible(true);
            //         oEvent.getSource().setValueState("None");
            //     }


            // },


            onAttachItemOpen1: function (oEvent) {

                var obj = oEvent.getSource().getBindingContext("AttachModel1").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen2: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel2").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen3: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel3").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen4: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel4").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen5: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel5").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen6: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel6").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen7: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel7").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen8: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel8").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },

            onAttachItemOpen: function (oEvent) {


                var obj = oEvent.getSource().getBindingContext("AttachModel1").getObject();
                // window.open(obj.Uri);
                var Media = obj.__metadata.media_src;
                var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
                window.open(sMedia);
            },




            validateForm: function () {
                var mandFields = [];
                // mandFields = ["idAdviceDate", "idDecisionDate", "idDecision", "idSelectInq","DisAut", "InvProSan"];
                if (compBtn == "idCompleteA") {
                    mandFields = ["idAdviceDate", "idDecisionDate", "idDecision", "DisAut", "InvProSan", "idFSApproval"];
                } else {
                    mandFields = ["idSelectInq"];
                }
                if (this.validateArray(mandFields)) {
                    if (this.validateFSApproval() === false) {
                        return false;
                    }
                    if (compBtn !== "idCompleteA") {

                        if (ifOfficer === "Yes") {


                            if (this.ValidateMemorandomOFFields() === false) {
                                return false;
                            }
                            if (this.Validateunder203iiiOFFields() === false) {
                                return false;
                            }

                        } else {

                            if (this.validateChargeSheetAW() === false) {
                                return false;
                            }
                            if (this.ValidateAW12EFields() === false) {
                                return false;
                            }
                            if (this.ValidateAW12FFields() === false) {
                                return false;
                            }

                        }
                    }


                    return true;
                } else {
                    return false;
                }
                // }
            },


            validateArray: function (array) {
                //  var flag = false;
                //array.every(function (item) {
                for (var i = 0; i < array.length; i++) {
                    if (that.getView().byId(array[i]).mProperties.value !== undefined && that.getView().byId(array[i]).getVisible() == true) {
                        if (that.getView().byId(array[i]).getValue() == null ||
                            that.getView().byId(array[i]).getValue() == "") {
                            that.getView().byId(array[i]).setValueState("Error");

                            var sMessage = "Please enter all mandatory fields to submit the request";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            //  flag = true;
                            return false;

                            // if (that.validateDependancies(array[i]) === false) {
                            //     return false;
                            // } 
                        }
                        // else{
                        //     return true;
                        // }
                    }
                    else { //for drop down fields 
                        if ((that.getView().byId(array[i]).getSelectedKey() == null ||
                            that.getView().byId(array[i]).getSelectedKey() == "") &&
                            that.getView().byId(array[i]).getVisible() == true) {
                            that.getView().byId(array[i]).setValueState("Error");
                            var sMessage = "Please enter all mandatory fields to submit the request";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            //  flag = true;
                            return false;

                        }
                        // else {

                        //     return true;
                        //     // if (that.validateDependancies(array[i]) === false) {
                        //     //     return false;
                        //     // } 
                        // }
                    }
                }
                return true;

            },



            // validateDependancies: function (item) {
            //     switch (item) {
            //         // case "idCauseAction":
            //         //     if (that.validateCauseAction()) {
            //         //         return true;
            //         //     } else {
            //         //         // flag = true;
            //         //         return false;
            //         //     }
            //         //     break;


            //         case "idNoticeReply":
            //             var array = ["idReplyDate"];
            //             if (that.validateArray(array)) {
            //                 return true;
            //             } else {
            //                 return false;
            //             }
            //             break;
            //         case "idAccept":
            //             if (that.validateChargeSheetAW()) {
            //                 return true;
            //             } else {
            //                 // flag = true;
            //                 return false;
            //             }
            //         default:
            //             return true;
            //             break;
            //     }
            // },

            validateChargeSheetAW: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/ChargeSheetAW") === true) {
                    var mandFields = ["idChrgSheetDate", "idRemarks3", "idAckChrSheet", "idRemarks4", "idAWSODDate", "idAccpt"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            validateFSApproval: function () {
                if (compBtn == "idCompleteA") {
                    if (this.getView().getModel("oGlobalModel").getProperty("/FSApproval") === true) {
                        var mandFields = ["idVigiDate", "idAppRecDate", "idFinalAppDate", "idRemarks2"];
                        if (this.validateArray(mandFields)) {
                            return true;
                        } else {
                            return false;
                        }
                    } else {
                        return true;
                    }
                }
            },

            // validateOFNotice: function () {
            //     if (this.getView().getModel("oGlobalModel").getProperty("/Notice") === true) {
            //         var mandFields = ["idNoticeDate", "idNoticeAckDate", "idNoticeStatus"];
            //         if (this.validateArray(mandFields)) {
            //             return true;
            //         } else {
            //             return false;
            //         }
            //     } else {
            //         return true;
            //     }
            // },

            validateCauseAction: function (mandFields) { //call this if user select Yes for Cause Action .. to be done
                if (this.getView().getModel("oGlobalModel").getProperty("/causAction") === true) {
                    var mandFields = ["idIncidentDate"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            validateNoticeAction: function (mandFields) { //call this if user select Yes for Cause Action .. to be done
                if (this.getView().getModel("oGlobalModel").getProperty("/Noti") === true) {
                    var mandFields = ["idIncidentDate3"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            // ValidateOfficerFields: function () {
            //     if (this.getView().getModel("oGlobalModel").getProperty("/Officer") === true) {
            //         var mandFields = ["idNotice"];
            //         if (this.validateArray(mandFields)) {
            //             return true;
            //         } else {
            //             return false;
            //         }
            //     } else {
            //         return true;
            //     }
            // },

            ValidateMemorandomOFFields: function () {

                if (this.getView().getModel("oGlobalModel").getProperty("/MemorandomOF") === true) {
                    var mandFields = ["idMemoDate", "idRemarks5", "idAckMemoDate", "idRemarks6", "sodSubmitted"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            Validateunder203iiiOFFields: function () {

                if (this.getView().getModel("oGlobalModel").getProperty("/Notice3") === true) {
                    var mandFields = ["idIncidentDate3", "idMemoOrderDate", "idAckmemoOrderDate", "idRemarks8", "idOrderStatus"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            ValidateAW12EFields: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/AW12E") === true) {
                    var mandFields = ["idnoticeDate", "idAckDate", "idReplyRecDate", "idAccept"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },

            ValidateAW12FFields: function () {
                if (this.getView().getModel("oGlobalModel").getProperty("/AW12F") === true) {
                    var mandFields = ["idnoticeDateF", "idAckDateF", "idReplyRecDateF", "idAcceptF"];
                    if (this.validateArray(mandFields)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }
            },


            onDeleteFileItem: function (oEvent) {

                var AttachModel;
                var sId = oEvent.getSource().getParent().getId().split("_")[1];
                if (sId == "1")
                    AttachModel = AttachModel1;
                else if (sId == "2")
                    AttachModel = AttachModel2;
                else if (sId == "3")
                    AttachModel = AttachModel3;
                else if (sId == "4")
                    AttachModel = AttachModel4;
                else if (sId == "5")
                    AttachModel = AttachModel5;
                else if (sId == "6")
                    AttachModel = AttachModel6;
                else if (sId == "7")
                    AttachModel = AttachModel7;
                else if (sId == "8")
                    AttachModel = AttachModel8;

                attData = { results: [] };

                for (var i = 0; i < AttachModel.oData.length; i++) {
                    var attachFound = false;
                    if (AttachModel.oData[i].FileName == oEvent.getSource().getFileName()) {
                        AttachModel.oData[i].DeleteFlag = "X"
                        attData.results.push(AttachModel.oData[i]);
                        AttachModel.oData.splice(i, 1);

                    }

                }
                AttachModel.refresh();
                AttachModel.updateBindings();

                // create call to Delete Att File 

                var oServiceModel = this.getView().getModel("FSA");
                if (attData.results.length > 0) {
                    var obj = attData.results[0];

                    this.slug = CaseId + "|" + Uprn + "|" + Pfid + "|" + obj.PartA_B + "|" + obj.FileName + "|" + obj.DeleteFlag;

                    var e = {
                        "x-csrf-token": oServiceModel.getSecurityToken(),
                        slug: this.slug
                    }
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: obj,
                        async: true,

                        success: function (oData, response) {


                        },
                        error: function (error, response) {

                        }
                    })
                }


            },




            onChange: function (oEvent) {

                var sId = oEvent.getSource().getId().split("_")[3];
                if (sId == "1")
                    PartA_B = "01"
                else if (sId == "2")
                    PartA_B = "02"
                else if (sId == "3")
                    PartA_B = "03"
                else if (sId == "4")
                    PartA_B = "04"
                else if (sId == "5")
                    PartA_B = "05"
                else if (sId == "6")
                    PartA_B = "06"
                else if (sId == "7")
                    PartA_B = "07"
                else if (sId == "8")
                    PartA_B = "08"

                var oUploadCollection = oEvent.getSource();

                var oView = this.getView();
                var oModel = oView.getModel("FSA");
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                array[0].CaseId = CaseId;
                array[0].Uprn = Uprn;
                array[0].Pernr = Pfid;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;
                array[0].PartA_B = PartA_B;

                attData.results.push(array[0]);



            },


            onBeforeUploadStarts: function (oEvent) {

                var oCustomerHeaderSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oCustomerHeaderSlug);
            },




            onPressSubmit: function (oEvent) {

                compBtn = oEvent.mParameters.id.split("-")[oEvent.mParameters.id.split("-").length - 1];


                // if (ifOfficer === "Yes") {
                //=============Attachment Start=====================
                var Uploaddata1 = this.getView().byId("idUploadShow_1").getItems();
                var Uploaddata2 = this.getView().byId("idUploadNotice2_2").getItems();
                var Uploaddata3 = this.getView().byId("idUploadAdvice_3").getItems();
                var Uploaddata4 = this.getView().byId("idUploadClosure_4").getItems();
                var Uploaddata5 = this.getView().byId("idUpload12F_5").getItems();
                var Uploaddata6 = this.getView().byId("idUploadMemo_6").getItems();
                var Uploaddata7 = this.getView().byId("idUploadCS_7").getItems();
                var Uploaddata8 = this.getView().byId("idUploadNotice3_8").getItems();

                // if (Uploaddata.length > 1) {
                //     sap.m.MessageBox.error("Multiple files are not allowed");
                //     return;
                // }
                //// else {
                var attacharry = [];
                var oServiceModel = this.getView().getModel("FSA");
                if (attData.results.length > 0) {
                    if (attData.results[0].Uri === undefined) {

                        for (var i = 0; i < attData.results.length; i++) {
                            var obj = attData.results[i];
                            obj.childarray = [];


                            for (var j = 0; j < Uploaddata1.length; j++) {
                                var obj1 = Uploaddata1[j];
                                if (obj.FileName === obj1.getFileName()) {
                                    obj.childarray.push(obj1);
                                    attacharry.push(obj);
                                }
                            }

                            for (var k = 0; k < Uploaddata2.length; k++) {
                                var obj2 = Uploaddata2[k];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var l = 0; l < Uploaddata3.length; l++) {
                                var obj2 = Uploaddata3[l];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var m = 0; m < Uploaddata4.length; m++) {
                                var obj2 = Uploaddata4[m];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var n = 0; n < Uploaddata5.length; n++) {
                                var obj2 = Uploaddata5[n];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var o = 0; o < Uploaddata6.length; o++) {
                                var obj2 = Uploaddata6[o];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var p = 0; p < Uploaddata7.length; p++) {
                                var obj2 = Uploaddata7[p];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }
                            for (var q = 0; q < Uploaddata8.length; q++) {
                                var obj2 = Uploaddata8[q];
                                if (obj.FileName === obj2.getFileName()) {
                                    obj.childarray.push(obj2);
                                    attacharry.push(obj);
                                }
                            }

                        }

                        for (var i in attacharry) {
                            if (Uploaddata1.length > 0 || Uploaddata2.length > 0 || Uploaddata3.length > 0
                                || Uploaddata4.length > 0 || Uploaddata5.length > 0 || Uploaddata6.length > 0
                                || Uploaddata7.length > 0 || Uploaddata8.length > 0) {
                                this.slug = CaseId + "|" + Uprn + "|" + Pfid + "|" + attacharry[i].PartA_B + "|" + attacharry[i].FileName;
                            }
                            else {
                                this.slug = CaseId + "|" + Uprn + "|" + Pfid + "|" + '' + "|" + '';
                            }
                            var e = {
                                "x-csrf-token": oServiceModel.getSecurityToken(),
                                slug: this.slug
                            }
                            jQuery.ajax({
                                type: "POST",
                                url: oServiceModel.sServiceUrl + "/AttachmentSet",
                                headers: e,
                                cache: false,
                                contentType: false,
                                processData: false,
                                data: attacharry[i],
                                async: false,

                                success: function (oData, response) {


                                },
                                error: function (error, response) {

                                }
                            })
                        }
                    }
                }



                //}


                //   }


                //========================Attachment End========================   




                var dataModel = this.getView().getModel("oDataModel");
                var jModel = new sap.ui.model.json.JSONModel();
                var Data = dataModel.getData();
                Data = dataModel.getJSON();
                jModel.setJSON(Data);

                this.submitFlag;
                if (oEvent.getSource().mProperties.text === "Save") {
                    this.submitFlag = "S"
                    jModel.oData.ActionType = "S1S"
                }
                else {
                    jModel.oData.ActionType = "S1C"
                    this.submitFlag = "C"

                    //Validation of mandatory fields

                    if (mandtDOL === "Yes" && compBtn == "idCompleteA") {
                        if (this.getView().byId("idLetterIssueDate").getValue() === "") {
                            that.getView().byId("idLetterIssueDate").setValueState("Error");
                            var sMessage = "Please enter Date of Letter Issue to submit the request";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            return;
                        }
                    }

                    if (mandtClosureDate === "Yes" && compBtn == "idCompleteA") {
                        if (this.getView().byId("idClosureDate").getValue() === "") {
                            that.getView().byId("idClosureDate").setValueState("Error");
                            var sMessage = "Please enter Date of Closure to submit the request";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            return;
                        }
                    }

                    if (mandtClosurComment === "Yes" && compBtn == "idCompleteA") {
                        if (this.getView().byId("idColsureComment").getValue() === "") {
                            this.getView().byId("idColsureComment").setValueState("Error");
                            var sMessage = "Please enter Closure Comment to submit the request";
                            var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                .length;
                            sap.m.MessageBox.error(sMessage, {
                                styleClass: bCompact ? "sapUiSizeCompact" : "",
                            });
                            return;
                        }
                    }

                    if (compBtn !== "idCompleteA") {
                        if (this.getView().getModel("oGlobalModel").getProperty("/causAction") === true) {

                            if (this.getView().byId("idIncidentDate").getValue() === "") {
                                this.getView().byId("idIncidentDate").setValueState("Error")
                                var sMessage = "Please enter Date of Incident for Order 20 3 (II) to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }

                    if (compBtn !== "idCompleteA") {
                        if (this.getView().byId("idNoticeReply").getSelectedKey() === "Yes") {

                            if (this.getView().byId("idReplyDate").getValue() === "" || this.getView().byId("idReplyDate").getValue() === null) {
                                this.getView().byId("idReplyDate").setValueState("Error")
                                var sMessage = "Please enter Reply of 12 (e) notice to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }

                    if (compBtn !== "idCompleteA") {
                        if (this.getView().byId("idNoticeReplyF").getSelectedKey() === "Yes") {

                            if (this.getView().byId("idReplyDateF").getValue() === "" || this.getView().byId("idReplyDateF").getValue() === null) {
                                this.getView().byId("idReplyDateF").setValueState("Error")
                                var sMessage = "Please enter Reply of 12 (f) notice to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }


                    // if(compBtn !== "idCompleteA") {
                    //     if (this.getView().getModel("oGlobalModel").getProperty("/Notice3") === true) {

                    //         ["idIncidentDate3", "idMemoOrderDate", "idAckmemoOrderDate", "idRemarks8","idOrderStatus"].forEach(function (item) {
                    //             if (that.getView().byId(item).getValue() == null || 
                    //             that.getView().byId(item).getValue() == ""
                    //             ) {
                    //                 that.getView().byId(item).setValueState("Error");
                    //                 var sMessage = "Please enter required fields for Order 20 3 (III) to submit the request";
                    //                 var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    //                     .length;
                    //                 sap.m.MessageBox.error(sMessage, {
                    //                     styleClass: bCompact ? "sapUiSizeCompact" : "",
                    //                 });
                    //                 return;
                    //             }
                    //         });
                    //     }
                    // }

                    // if(compBtn !== "idCompleteA") {

                    //             if (that.getView().byId("idSelectInq").getSelectedKey() == null || 
                    //             that.getView().byId("idSelectInq").getSelectedKey() == "") {
                    //                 that.getView().byId("idSelectInq").setValueState("Error");
                    //                 var sMessage = "Please enter next level of action to submit the request";
                    //                 var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    //                     .length;
                    //                 sap.m.MessageBox.error(sMessage, {
                    //                     styleClass: bCompact ? "sapUiSizeCompact" : "",
                    //                 });
                    //                 return;
                    //             }

                    // }
                    // if(compBtn !== "idCompleteA") {

                    //     if ((this.getView().byId("idNoticeReply").getSelectedKey() === "Yes" ) 
                    //     || (this.getView().byId("idNoticeReplyF").getSelectedKey() === "Yes" ))  {

                    //         var array = ["idReplyDate", "idReplyDateF"];
                    //         for (var i = 0; i < array.length; i++) {
                    //             if (that.getView().byId(array[i]).mProperties.value !== undefined && that.getView().byId(array[i]).getVisible()==true) {
                    //                 if (that.getView().byId(array[i]).getValue() == null ||
                    //                     that.getView().byId(array[i]).getValue() == "") {
                    //                     that.getView().byId(array[i]).setValueState("Error");
                    //                 var sMessage = "Please enter all mandatory fields to submit the request";
                    //                 var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                    //                     .length;
                    //                 sap.m.MessageBox.error(sMessage, {
                    //                     styleClass: bCompact ? "sapUiSizeCompact" : "",
                    //                 });
                    //                 return;

                    //                 }
                    //             }
                    //         }
                    //     }
                    // }

                    if (compBtn !== "idCompleteA") {
                        if (this.getView().getModel("oGlobalModel").getProperty("/MemorandomOFSOD") === true) {
                            if (this.getView().byId("idMemoSODDate").getValue() === "" || this.getView().byId("idMemoSODDate").getValue() === null) {
                                this.getView().byId("idMemoSODDate").setValueState("Error");
                                var sMessage = "Please enter Date of Statement of Defence (SOD) to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                            if (this.getView().byId("idRecSODDate").getValue() === "" || this.getView().byId("idRecSODDate").getValue() === null) {
                                this.getView().byId("idRecSODDate").setValueState("Error");
                                var sMessage = "Please enter Date of SOD received at DM Cell to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                            if (this.getView().byId("idRemarks7").getValue() === "" || this.getView().byId("idRemarks7").getValue() === null) {
                                this.getView().byId("idRemarks7").setValueState("Error");
                                var sMessage = "Please enter Remark to submit the request";
                                var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                                    .length;
                                sap.m.MessageBox.error(sMessage, {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                });
                                return;
                            }
                        }
                    }
                }


                // oDataModel.refresh();
                // oDataModel.updateBindings();


                jModel.oData.DateOfIncident_20_3_II = this.dateForSap(new Date(jModel.oData.DateOfIncident_20_3_II));
                jModel.oData.ExpDateAction_20_3_II = this.dateForSap(new Date(jModel.oData.ExpDateAction_20_3_II));
                jModel.oData.DateOfRetireStaff_20_3_II = this.dateForSap(new Date(jModel.oData.DateOfRetireStaff_20_3_II));
                jModel.oData.ShowCauseNoticeDate = this.dateForSap(new Date(jModel.oData.ShowCauseNoticeDate));
                jModel.oData.Date203IiOrder = this.dateForSap(new Date(jModel.oData.Date203IiOrder));
                jModel.oData.AckDate203IiOrder = this.dateForSap(new Date(jModel.oData.AckDate203IiOrder));
                jModel.oData.FirstStageAdviceDate = this.dateForSap(new Date(jModel.oData.FirstStageAdviceDate));
                jModel.oData.FirstStgDecByDa = this.dateForSap(new Date(jModel.oData.FirstStgDecByDa));
                jModel.oData.SentVigiDept = this.dateForSap(new Date(jModel.oData.SentVigiDept));
                jModel.oData.ApprovalRcvdFromVigiDept = this.dateForSap(new Date(jModel.oData.ApprovalRcvdFromVigiDept));
                jModel.oData.ResentAfterRecnsdration = this.dateForSap(new Date(jModel.oData.ResentAfterRecnsdration));
                jModel.oData.RcvdForRecnsdration = this.dateForSap(new Date(jModel.oData.RcvdForRecnsdration));
                jModel.oData.FinalApprReceived = this.dateForSap(new Date(jModel.oData.FinalApprReceived));
                jModel.oData.DateOfLtrIssue = this.dateForSap(new Date(jModel.oData.DateOfLtrIssue));
                jModel.oData.ClosureDate = this.dateForSap(new Date(jModel.oData.ClosureDate));
                jModel.oData.TwelveENotice = this.dateForSap(new Date(jModel.oData.TwelveENotice));
                jModel.oData.TwelveEAcknowledgeDate = this.dateForSap(new Date(jModel.oData.TwelveEAcknowledgeDate));
                jModel.oData.TwelveEReplyDate = this.dateForSap(new Date(jModel.oData.TwelveEReplyDate));
                jModel.oData.TwelveEReplyRcvdDate = this.dateForSap(new Date(jModel.oData.TwelveEReplyRcvdDate));
                jModel.oData.TwelveFNotice = this.dateForSap(new Date(jModel.oData.TwelveFNotice));
                jModel.oData.TwelveFAcknowledgeDate = this.dateForSap(new Date(jModel.oData.TwelveFAcknowledgeDate));
                jModel.oData.TwelveFReplyDate = this.dateForSap(new Date(jModel.oData.TwelveFReplyDate));
                jModel.oData.TwelveFReplyRcvdDate = this.dateForSap(new Date(jModel.oData.TwelveFReplyRcvdDate));
                jModel.oData.ChargeSheetDate = this.dateForSap(new Date(jModel.oData.ChargeSheetDate));
                jModel.oData.ChargeSheetSupplDate = this.dateForSap(new Date(jModel.oData.ChargeSheetSupplDate));
                jModel.oData.ChargeSheetCorrigendumDate = this.dateForSap(new Date(jModel.oData.ChargeSheetCorrigendumDate));
                jModel.oData.AckChargeSheetDate = this.dateForSap(new Date(jModel.oData.AckChargeSheetDate));
                jModel.oData.AckSupplChargeSheetDate = this.dateForSap(new Date(jModel.oData.AckSupplChargeSheetDate));
                jModel.oData.AckCorigendumChrgSheetDate = this.dateForSap(new Date(jModel.oData.AckCorigendumChrgSheetDate));
                jModel.oData.DateOfSodAwrdStf = this.dateForSap(new Date(jModel.oData.DateOfSodAwrdStf));
                jModel.oData.OffcMemoDate = this.dateForSap(new Date(jModel.oData.OffcMemoDate));
                jModel.oData.OffcSupplMemoDate = this.dateForSap(new Date(jModel.oData.OffcSupplMemoDate));
                jModel.oData.OffcCorrigendumMemoDate = this.dateForSap(new Date(jModel.oData.OffcCorrigendumMemoDate));
                jModel.oData.OffcMemoAckDate = this.dateForSap(new Date(jModel.oData.OffcMemoAckDate));
                jModel.oData.OffcSupplMemoAckDate = this.dateForSap(new Date(jModel.oData.OffcSupplMemoAckDate));
                jModel.oData.OffcCorrigendumMemoAckDate = this.dateForSap(new Date(jModel.oData.OffcCorrigendumMemoAckDate));
                jModel.oData.DateOfIncident_20_3_III = this.dateForSap(new Date(jModel.oData.DateOfIncident_20_3_III));
                jModel.oData.DateOfRetireStaff_20_3_III = this.dateForSap(new Date(jModel.oData.DateOfRetireStaff_20_3_III));
                jModel.oData.ExpDateAction_20_3_III = this.dateForSap(new Date(jModel.oData.ExpDateAction_20_3_III));
                jModel.oData.OrdrUndr203IiiDate = this.dateForSap(new Date(jModel.oData.OrdrUndr203IiiDate));
                jModel.oData.OrdrUndr203IiiAckDate = this.dateForSap(new Date(jModel.oData.OrdrUndr203IiiAckDate));
                jModel.oData.DateOfSod = this.dateForSap(new Date(jModel.oData.DateOfSod));
                jModel.oData.SODRcvdDMCell = this.dateForSap(new Date(jModel.oData.SODRcvdDMCell));


                if (that.submitFlag === "S") {
                    this.getView().getModel("FSA").create("/Stage1FormSet", jModel.oData, {
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();

                            sap.m.MessageBox.success("Data Saved Successfully");
                            sCaseId = encodeURIComponent(oData.CaseId.trim());
                            sUprn = encodeURIComponent(oData.Uprn.trim());
                            Pfid = oData.Pernr;
                            that.oDataFetch(sCaseId, sUprn, Pfid);
                        }.bind(this),
                        error: (that._fBackEndInvocationError)
                    });
                }
                else if (that.submitFlag === "C") {
                    if (this.validateForm()) {
                        this.getView().getModel("FSA").create("/Stage1FormSet", jModel.oData, {
                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                // 
                                if (compBtn == "idCompleteA") {
                                    // sap.m.MessageBox.success("First Stage Advice Completed");

                                    sap.m.MessageBox.success("First Stage Advice Completed"
                                        , {
                                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                                            title: "Success",
                                            actions: [sap.m.MessageBox.Action.OK],
                                            onClose: function () {
                                                that.onPressBack();
                                            }
                                        });
                                } else {
                                    // sap.m.MessageBox.success("Memorandum/Chargesheet Completed");
                                    sap.m.MessageBox.success("Memorandum/Chargesheet Completed"
                                        , {
                                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                                            title: "Success",
                                            actions: [sap.m.MessageBox.Action.OK],
                                            onClose: function () {
                                                that.onPressBack();
                                            }
                                        });
                                }

                                //   that.onObjectMatched(oData.CaseId, oData.Pfid, oData.Uprn, oData.CaseStatus);
                            }.bind(this),
                            error: (that._fBackEndInvocationError)
                        });
                    }

                }



                //  }


            },

            dateForSap: function (inDate) {
                if (inDate.getFullYear() !== 1970) {

                    var tdDt = new Date(inDate);
                    var h = tdDt.getUTCHours();
                    var min = tdDt.getUTCMinutes() + 1;
                    var sec = tdDt.getUTCSeconds() + 1;

                    var uDtYyyy = '';
                    var year = '';
                    var mth = '';
                    var day = '';
                    var month = '';
                    var fDay = '';
                    year = tdDt.getFullYear();
                    mth = tdDt.getMonth();
                    day = tdDt.getDate();

                    if (mth < 10) {
                        month = (+(mth) + 1);
                        if (month < 10) {
                            month = "0" + month;
                        }
                    } else
                        month = "" + (+(mth) + 1);
                    if (day < 10)
                        fDay = '0' + day;
                    else
                        fDay = "" + day;
                    uDtYyyy = year + "-" + month + "-" + fDay;

                    var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
                    return outDate;
                }
                else {
                    return null;
                }
            },

            onSelectIncidentDate: function (oEvent) {

                var date = this.getView().byId("idIncidentDate").getDateValue();
                var IncDate = date.getDate() + "." + (date.getMonth() + 1) + "." + date.getFullYear();

                // var DateInput = new Date(this.getView().byId("idIncidentDate").getDateValue());
                // var sMonth = Number(DateInput.getMonth()) + 1;
                // var formattedDate = DateInput.getFullYear() + "-" + sMonth.toString() + "-" + DateInput.getDate() + "T05:30:00";
                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "dd.MM.yyyy",
                // });
                // var IncDate = oFormatDate.parse(formattedDate);
                that.validateDateValue(oEvent);


                this.getView().getModel("FSA").read("/DateOfIncidentSet(Pernr='" + Pfid + "',Date='" + IncDate + "')", {
                    // filters: aFilter,
                    success: (that.getIncDateSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            onSelectIncidentDate3: function (oEvent) {

                var date = this.getView().byId("idIncidentDate3").getDateValue();
                var IncDate3 = date.getDate() + "." + (date.getMonth() + 1) + "." + date.getFullYear();

                // var DateInput = new Date(this.getView().byId("idIncidentDate").getDateValue());
                // var sMonth = Number(DateInput.getMonth()) + 1;
                // var formattedDate = DateInput.getFullYear() + "-" + sMonth.toString() + "-" + DateInput.getDate() + "T05:30:00";
                // var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                //     pattern: "dd.MM.yyyy",
                // });
                // var IncDate = oFormatDate.parse(formattedDate);
                that.validateDateValue(oEvent);


                this.getView().getModel("FSA").read("/DateOfIncidentSet(Pernr='" + Pfid + "',Date='" + IncDate3 + "')", {
                    // filters: aFilter,
                    success: (that.getIncDate3Success),
                    error: (that._fBackEndInvocationError)
                });


            },

            getIncDateSuccess: function (oData) {

                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd/MM/yyyy",
                });

                var ExpDate = oFormatDate.format(oData.SuperanuationDate);

                that.getView().byId("idExpDate").setValue(ExpDate);


            },

            getIncDate3Success: function (oData) {

                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "dd/MM/yyyy",
                });

                var ExpDate3 = oFormatDate.format(oData.SuperanuationDate);

                that.getView().byId("idExpDate3").setValue(ExpDate3);


            },

            //-------------21/11-----Second UAT------------

            validateDateValueMemo: function (oEvent) {

                var dateInput = that.getView().byId("idMemoDate").getDateValue();
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idSuppMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idCorMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));

                    that.getView().byId("idAckSuppMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckCorrMemo").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));


                    that.getView().byId("idSuppMemoDate").setValue(null);
                    that.getView().byId("idCorMemoDate").setValue(null);
                    that.getView().byId("idAckMemoDate").setValue(null);
                    that.getView().byId("idAckSuppMemoDate").setValue(null);
                    that.getView().byId("idAckCorrMemo").setValue(null);
                }

                this.validateDateValue(oEvent);

            },

            validateDateValueSuppMemo: function (oEvent) {
                that.getView().byId("idSuppMemoDate").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idSuppMemoDate").getDateValue());
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idAckSuppMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckSuppMemoDate").setValue(null);

                    if (dateInput < that.getView().byId("idMemoDate").getDateValue()) {
                        sap.m.MessageBox.show("Date entered cannot be less than the Memorandum Date.", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("idSuppMemoDate").setValueState("Error");
                        that.getView().byId("idSuppMemoDate").setValue(null);
                    }
                }

            },

            validateDateValueCorMemo: function (oEvent) {
                that.getView().byId("idCorMemoDate").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idCorMemoDate").getDateValue());
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idAckCorrMemo").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckCorrMemo").setValue(null);

                    if (dateInput < that.getView().byId("idMemoDate").getDateValue()) {
                        sap.m.MessageBox.show("Date entered cannot be less than the Memorandum Date.", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("idCorMemoDate").setValueState("Error");
                        that.getView().byId("idCorMemoDate").setValue(null);
                    }
                }

            },

            validateAckSuppmemo: function () {
                that.getView().byId("idAckSuppMemoDate").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idAckSuppMemoDate").getDateValue());
                if (dateInput < that.getView().byId("idSuppMemoDate").getDateValue()) {
                    sap.m.MessageBox.show("Date entered cannot be less than the Supplementary Memorandum Date.", {
                        icon: sap.m.MessageBox.Icon.error,
                        title: "Error"
                    });
                    this.getView().byId("idAckSuppMemoDate").setValueState("Error");
                    that.getView().byId("idAckSuppMemoDate").setValue(null);
                }
            },

            validateAckComemo: function () {
                that.getView().byId("idAckCorrMemo").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idAckCorrMemo").getDateValue());
                if (dateInput < that.getView().byId("idCorMemoDate").getDateValue()) {
                    sap.m.MessageBox.show("Date entered cannot be less than the Corrigendum Memorandum Date.", {
                        icon: sap.m.MessageBox.Icon.error,
                        title: "Error"
                    });
                    this.getView().byId("idAckCorrMemo").setValueState("Error");
                    that.getView().byId("idAckCorrMemo").setValue(null);
                }
            },

            //for AW

            validateDateValueChrgSheet: function (oEvent) {
                that.getView().byId("idChrgSheetDate").setValueState("None");
                var dateInput = that.getView().byId("idChrgSheetDate").getDateValue();
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idSuppChrSheetDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idCorCharSheetDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckChrSheet").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));

                    that.getView().byId("idAckSuppChrSheet").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckCorrCharSheet").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));


                    that.getView().byId("idSuppChrSheetDate").setValue(null);
                    that.getView().byId("idCorCharSheetDate").setValue(null);
                    that.getView().byId("idAckChrSheet").setValue(null);
                    that.getView().byId("idAckSuppChrSheet").setValue(null);
                    that.getView().byId("idAckCorrCharSheet").setValue(null);
                    this.validateDateValue(oEvent);
                }
            },

            validateDateValueSuppCS: function (oEvent) {
                that.getView().byId("idSuppChrSheetDate").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idSuppChrSheetDate").getDateValue());
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idAckSuppChrSheet").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckSuppChrSheet").setValue(null);

                    if (dateInput < that.getView().byId("idChrgSheetDate").getDateValue()) {
                        sap.m.MessageBox.show("Date entered cannot be less than the ChargeSheet Date.", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("idSuppChrSheetDate").setValueState("Error");
                        that.getView().byId("idSuppChrSheetDate").setValue(null);
                    }
                }

            },

            validateDateValueCorCS: function (oEvent) {
                that.getView().byId("idCorCharSheetDate").setValueState("None");
                var dateInput = this.DateFormat(that.getView().byId("idCorCharSheetDate").getDateValue());
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idAckCorrCharSheet").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idAckCorrCharSheet").setValue(null);

                    if (dateInput < that.getView().byId("idChrgSheetDate").getDateValue()) {
                        sap.m.MessageBox.show("Date entered cannot be less than the ChargeSheet Date.", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        this.getView().byId("idCorCharSheetDate").setValueState("Error");
                        that.getView().byId("idCorCharSheetDate").setValue(null);
                    }
                }

            },

            validateAckSuppCS: function () {
                that.getView().byId("idAckSuppChrSheet").setValueState("None")
                var dateInput = this.DateFormat(that.getView().byId("idAckSuppChrSheet").getDateValue());
                if (dateInput < that.getView().byId("idSuppChrSheetDate").getDateValue()) {
                    sap.m.MessageBox.show("Date entered cannot be less than the Supplementary chargesheet Date.", {
                        icon: sap.m.MessageBox.Icon.error,
                        title: "Error"
                    });
                    this.getView().byId("idAckSuppChrSheet").setValueState("Error");
                    that.getView().byId("idAckSuppChrSheet").setValue(null);
                }
            },

            validateAckCoCS: function () {
                that.getView().byId("idAckCorrCharSheet").setValueState("None")
                var dateInput = this.DateFormat(that.getView().byId("idAckCorrCharSheet").getDateValue());
                if (dateInput < that.getView().byId("idCorCharSheetDate").getDateValue()) {
                    sap.m.MessageBox.show("Date entered cannot be less than the Corrigendum chargesheet Date.", {
                        icon: sap.m.MessageBox.Icon.error,
                        title: "Error"
                    });
                    this.getView().byId("idAckCorrCharSheet").setValueState("Error");
                    that.getView().byId("idAckCorrCharSheet").setValue(null);
                }
            },

            validateDateValueDADecision: function (oEvent) {
                this.validateDateValue(oEvent);

                var dateInput = that.getView().byId("idAdviceDate").getDateValue();
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idDecisionDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    // that.getView().byId("idDecisionDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate() + 1));
                }


            },

            validateDateValueVigi: function () {
                //  this.validateDateValue(oEvent);

                var dateInput = that.getView().byId("idDecisionDate").getDateValue();
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idVigiDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                }


            },

            validateDateValueCSMemo: function (oEvent) {
                this.validateDateValue(oEvent);

                var dateInput = that.getView().byId("idFinalAppDate").getDateValue();
                if (dateInput !== null && dateInput !== "") {
                    that.getView().byId("idChrgSheetDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                    that.getView().byId("idMemoDate").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));

                }

            },

            DateFormat: function (dateVal) {
                if (dateVal !== null && dateVal != "") {
                    var DateInput = dateVal;
                    var sMonth = Number(DateInput.getMonth()) + 1;
                    var formattedDate = DateInput.getFullYear() + "-" + sMonth.toString() + "-" + DateInput.getDate() + "T05:30:00";
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });
                    var oDate = oFormatDate.parse(formattedDate);
                    return oDate;
                }
            },
            // validation for all Dates in Sequence

            validateDateValue: function (oEvent) {
                var mandFields = ["idIncidentDate",
                    "idIssueDate", "idNoticeDate",
                    "idNoticeAckDate", "idAdviceDate", "idDecisionDate", "idLetterIssueDate", "idClosureDate", "idVigiDate", "idAppRecDate", "idReconDate", "idResentDate",
                    "idFinalAppDate", "idnoticeDate", "idAckDate", "idReplyDate",
                    "idReplyRecDate", "idnoticeDateF", "idAckDateF", "idReplyDateF", "idReplyRecDateF", "idChrgSheetDate",
                    // "idSuppChrSheetDate", "idCorCharSheetDate", "idAckChrSheet", "idAckSuppChrSheet", "idAckCorrCharSheet",
                    "idAWSODDate",
                    "idMemoDate",
                    //"idSuppMemoDate", "idCorMemoDate", "idAckMemoDate", "idAckSuppMemoDate", "idAckCorrMemo",
                    //  "idIncidentDate3",
                    "idMemoOrderDate", "idAckmemoOrderDate", "idMemoSODDate",
                    "idRecSODDate"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

                for (var i = 0; i < mandFields.length; i++) {
                    if (selectedId === mandFields[i]) {
                        this.getView().byId(mandFields[i]).setValueState("None");
                        for (var j = i; j < mandFields.length - 1; j++) {
                            var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                            that.getView().byId(mandFields[i]).setValueState("None");
                            that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                            that.getView().byId(mandFields[j + 1]).setValue(null);
                        }
                        for (var k = i; k > 0; k--) {
                            var dateInput = this.DateFormat(that.getView().byId(mandFields[i]).getDateValue());
                            //  that.getView().byId(mandFields[k - 1]).setMinDate(new Date('1900', '01', '01'));
                            if (dateInput < that.getView().byId(mandFields[k - 1]).getDateValue()) {
                                sap.m.MessageBox.show("Date entered cannot be greater than the previous dates. Either correct entered date or correct the previous date and enter all the dates again.", {
                                    icon: sap.m.MessageBox.Icon.error,
                                    title: "Error"
                                });
                                this.getView().byId(mandFields[i]).setValueState("Error");
                                that.getView().byId(mandFields[i]).setValue(null);
                                break;
                            }
                            else {
                                this.getView().byId(mandFields[i]).setValueState("None");
                            }
                        }

                    }
                    // break;
                }

            },

            onCauseActionSelect: function (oEvent) {

                if (this.getView().byId("idCauseAction").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/causAction", true);
                    if (ifOfficer === "Yes") {
                        this.getView().getModel("oGlobalModel").setProperty("/Officer", true);
                        this.getView().getModel("oGlobalModel").setProperty("/AwardStaff", false);
                    }
                    else {
                        this.getView().getModel("oGlobalModel").setProperty("/Officer", false);
                        this.getView().getModel("oGlobalModel").setProperty("/AwardStaff", true);
                    }


                }
                else {

                    this.getView().getModel("oGlobalModel").setProperty("/causAction", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Notice", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Officer", false);

                    // oDataModel.oData.DateOfIncident = null;
                    // oDataModel.oData.ExpDateAction = null;
                    // oDataModel.oData.DateOfRetireStaff = null;

                    // oDataModel.refresh();
                    // oDataModel.updateBindings();

                }
            },

            onNoticeSelect: function () {
                if (this.getView().byId("idNotice").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/Notice", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Notice", false);
                }
            },

            onThirdNoticeSelect: function () {
                if (this.getView().byId("idCuseAction3").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/Notice3", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Notice3", false);
                }
            },

            selectNotice3: function () {
                if (this.getView().byId("idSelectNotice3").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/Order3", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/Order3", false);
                }
            },

            onFSAppSelect: function () {

                this.getView().byId("idFSApproval").setValueState("None");

                if (this.getView().byId("idFSApproval").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/FSApproval", true);
                    this.validateDateValueVigi();
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/FSApproval", false);
                }
            },

            onDecisionSelect: function () {
                // this.getView().byId("idLetterIssueDate").setValue("");
                // this.getView().byId("idClosureDate").setValue("");

                this.getView().byId("idDecision").setValueState("None");

                var DeciCode = this.getView().byId("idDecision").getSelectedKey();
                if (ifOfficer === "Yes") {
                    if (DeciCode === "12" || DeciCode === "13") {
                        this.getView().byId("idLblDOLissue").setRequired(true);
                        mandtDOL = "Yes"
                    } else {
                        this.getView().byId("idLblDOLissue").setRequired(false);
                        mandtDOL = ""
                    }
                    if (DeciCode === "12" || DeciCode === "13" || DeciCode === "11" || DeciCode === "14") {
                        this.getView().byId("idLblClosureDate").setRequired(true);
                        this.getView().byId("idLblClosureComment").setRequired(true);
                        this.getView().getModel("oGlobalModel").setProperty("/Inquiry", false);
                        mandtClosureDate = "Yes"
                        mandtClosurComment = "Yes"


                        //==== changes in UAT============
                        this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", true);
                        this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", false);


                    } else {
                        this.getView().byId("idLblClosureDate").setRequired(false);
                        this.getView().byId("idLblClosureComment").setRequired(false);
                        mandtClosureDate = ""
                        mandtClosurComment = ""

                        this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", false);
                        this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", true);
                    }
                    // if (DeciCode === "14") {
                    //     this.getView().byId("idLblClosureComment").setRequired(true);
                    //     mandtClosurComment = "Yes"
                    // } else {
                    //     this.getView().byId("idLblClosureComment").setRequired(false);
                    //     mandtClosurComment = ""
                    // }
                }

                else {
                    if (DeciCode === "06" || DeciCode === "07") {
                        //for AW UAT changes
                        this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", true);
                        this.getView().getModel("oGlobalModel").setProperty("/Inquiry", false);
                        this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", false);

                        this.getView().byId("idLblClosureDate").setRequired(true);
                        this.getView().byId("idLblClosureComment").setRequired(true);
                        mandtClosureDate = "Yes"
                        mandtClosurComment = "Yes"

                    } else {
                        this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", false);
                        this.getView().byId("idLblClosureDate").setRequired(false);
                        this.getView().byId("idLblClosureComment").setRequired(false);
                        this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", true);
                        this.getView().getModel("oGlobalModel").setProperty("/Inquiry", true);
                        mandtClosureDate = ""
                        mandtClosurComment = ""

                    }
                    if (DeciCode === "07") {
                        this.getView().byId("idLblClosureComment").setRequired(true);
                        mandtClosurComment = "Yes"
                    } else {
                        this.getView().byId("idLblClosureComment").setRequired(false);
                        mandtClosurComment = ""
                    }
                }

                //===============================================================

                if (DeciCode === "03" || DeciCode === "04" || DeciCode === "05") {
                    DecisionFlag = "AW"
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Inquiry", true);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12E", false);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12F", false);
                }
                else if (DeciCode === "08" || DeciCode === "09" || DeciCode === "10") {
                    DecisionFlag = "OF"
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", true);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Inquiry", true);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12E", false);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12F", false);
                    // this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", false);
                }

                //put codition for Major and Minor based on deci code 01 or 02 
                else if (DeciCode === "01") {
                    DecisionFlag = "AW"
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12E", true);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12F", false);
                    this.getView().getModel("oGlobalModel").setProperty("/Inquiry", true);
                    // this.getView().getModel("oGlobalModel").setProperty("/DecisionClose", false);

                    //--------25/10
                    this.handleFieldVisibility();
                }
                else if (DeciCode === "02") {
                    DecisionFlag = "AW"
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12E", false);
                    this.getView().getModel("oGlobalModel").setProperty("/AW12F", true);
                    this.getView().getModel("oGlobalModel").setProperty("/Inquiry", true);
                    //--------25/10
                    this.handleFieldVisibility();

                }
                else {
                    DecisionFlag = ""
                }

                //  ============= 25/10
                if (DeciCode === "" || DeciCode === null) {
                    this.getView().getModel("oGlobalModel").setProperty("/PartBVisible", false);
                }




            },

            onAccptPunishSelect: function (oEvent) {
                oEvent.getSource().setValueState("None");

                this.handleFieldVisibility();
            },

            handleFieldVisibility: function () {
                //..........25/10
                if (this.getView().byId("idAccept").getSelectedKey() === "No" || this.getView().byId("idAcceptF").getSelectedKey() === "No") {
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", true);
                }


                else if (this.getView().byId("idAccept").getSelectedKey() === "Yes" || this.getView().byId("idAcceptF").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOF", false);
                    this.getView().getModel("oGlobalModel").setProperty("/ChargeSheetAW", false);



                }
                else { }

            },

            onChangeSOD: function () {

                this.getView().byId("sodSubmitted").setValueState("None");
                if (this.getView().byId("sodSubmitted").getSelectedKey() === "Yes") {
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOFSOD", true);
                }
                else {
                    this.getView().getModel("oGlobalModel").setProperty("/MemorandomOFSOD", false);

                }
            },

            onNoticeReplySelect: function () {
                if (this.getView().byId("idNoticeReply").getSelectedKey() === "Yes") {
                    this.getView().byId("idLblReplyDate").setVisible(true);
                    this.getView().byId("idReplyDate").setVisible(true);
                }
                else {
                    this.getView().byId("idLblReplyDate").setVisible(false);
                    this.getView().byId("idReplyDate").setVisible(false);
                }
            },

            onNoticeReplyFSelect: function () {
                if (this.getView().byId("idNoticeReplyF").getSelectedKey() === "Yes") {
                    this.getView().byId("idLblReplyDateF").setVisible(true);
                    this.getView().byId("idReplyDateF").setVisible(true);
                }
                else {
                    this.getView().byId("idLblReplyDateF").setVisible(false);
                    this.getView().byId("idReplyDateF").setVisible(false);
                }
            },

            validateFutureDate: function (oEvent) {

                var date = oEvent.getSource().mProperties.value;

                var dateParts = date.split("/");

                var TypeDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);

                if (TypeDate > new Date()) {

                    var Id = oEvent.getSource().sId;

                    var idParts = Id.split("-")[Id.split("-").length - 1];

                    this.getView().byId(idParts).setValue('');

                }

            },


            onAfterRendering: function () {

                this.fnattachEvent();
            },

            fnattachEvent: function () {


                // ["idIncidentDate", "idRetDate", "idExpDate",

                //     "idAdviceDate", "idDecisionDate", "idVigiDate", "idAppRecDate", "idFinalAppDate",

                //     "idAckDate", "idReplyDate", "idChrgSheetDate", "idAckChrSheet",

                //     "idAWSODDate", "idMemoDate", "idAckMemoDate",

                //     "idMemoOrderDate", "idAckmemoOrderDate", "idMemoSODDate", "idnoticeDate"].forEach(function (item, index) {

                ["idIncidentDate", "idIssueDate", "idNoticeDate", "idNoticeAckDate",

                    "idAdviceDate", "idDecisionDate", "idLetterIssueDate", "idClosureDate", "idVigiDate", "idAppRecDate", "idReconDate", "idResentDate",

                    "idFinalAppDate", "idnoticeDate", "idAckDate", "idReplyDate",

                    "idReplyRecDate", "idnoticeDateF", "idAckDateF", "idReplyDateF", "idReplyRecDateF", "idChrgSheetDate",

                    "idSuppChrSheetDate", "idCorCharSheetDate", "idAckChrSheet", "idAckSuppChrSheet", "idAckCorrCharSheet",

                    "idAWSODDate", "idMemoDate", "idSuppMemoDate", "idCorMemoDate", "idAckMemoDate", "idAckSuppMemoDate",

                    "idAckCorrMemo", "idIncidentDate3", "idRetDate3", "idExpDate3", "idMemoOrderDate", "idAckmemoOrderDate",

                    "idMemoSODDate", "idRecSODDate"].forEach(function (item, index) {

                        that.getView().byId(item).attachBrowserEvent("keydown", function (e) {

                            if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {

                                e.preventDefault();

                            }

                        });



                    });

            },



            onPressBack: function () {
                this.getOwnerComponent().getRouter().navTo("fsaOverview");
            },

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

            onPressPrevious: function(oEvent){
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData;
                // thatV.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                if (obj.CaseId !== "") {
                    var index = obj.CaseId.indexOf("/");
                    var caseidVal = obj.CaseId.slice(0, index) + "-" + obj.CaseId.slice(index + 1);
                }
                else {
                    var caseidVal = "";
                }

                //fomratting uprn 
              
                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                that.getOwnerComponent().getRouter().navTo("eifView", {
                    CaseId: caseidVal,
                    QueueRefNo: QueueRefNo,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    AdminRefNo: AdminRefNo,
                    newform: 'n'
                });
            },

            onPressNext: function(oEvent){
                var obj = oEvent.getSource().oPropagatedProperties.oModels.oGlobalModel.oData;
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                var InqSource = "INQUIRY";
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }

                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                that.getOwnerComponent().getRouter().navTo("inqView", {
                    CaseId: CaseId,
                    QueueRefNo: QueueRefNo,
                    Uprn: Uprn,
                    Pfid: obj.Pfid,
                    InqSource: InqSource,
                }); 
            }
        });
    });
