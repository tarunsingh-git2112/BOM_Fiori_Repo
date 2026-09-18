var that, rowContextPathz, CaseId, Pfid, Uprn, ent, sCaseId, sUprn, JSON, Identifier, OffcMemoDateFormatted, ChargeSheetDateFormatted, AttachModel1, AttachModel2, AttachModel3, AttachModel4, excelContent, attData, InqSource, FlagInt, OffcMemoDate, ChargeSheetDate;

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

        return Controller.extend("zmdmcell.controller.INQ.inqView", {
            onInit: function () {
                that = this;
                // var AttachmentModel = new sap.ui.model.json.JSONModel();
                // AttachmentModel.setData([]);
                // this.getView().setModel(AttachmentModel, "AttachmentModel");

                //===Used it for initial visibility (12/10/2022)====
                this.getView().byId("tb3").setVisible(false);
                this.getView().byId("pDisAction3").setVisible(false);

                this.getView().byId("tb1").setVisible(false);
                this.getView().byId("pDisAction1").setVisible(false);

                this.getView().byId("PreHear").setVisible(false);
                this.getView().byId("PreHeNo").setVisible(false);
                this.getView().byId("dpDh1").setVisible(false);
                this.getView().byId("rInh1").setVisible(false);
                this.getView().byId("dpDh2").setVisible(false);
                that.fnattachEvent();
                this.getOwnerComponent().getRouter().getRoute('inqView').attachPatternMatched(this._onObjectMatched, this);


                //======= End =======
            },

            onPressBack: function () {
                // var AttachmentModel = new sap.ui.model.json.JSONModel();
                // AttachmentModel.setData([]);
                // this.getView().setModel(AttachmentModel, "AttachmentModel");
                // oCaseModel = new JSONModel();
                // that.getView().setModel(oCaseModel, "oCaseModel");
                // var oPernrModel = new JSONModel([]);
                // this.getView().setModel(oPernrModel, "oPernrModel");

                this.getOwnerComponent().getRouter().navTo("inqOverview");
            },

            // onAfterRendering: function () {
            //     that.fnattachEvent();
            //     this.getOwnerComponent().getRouter().getRoute('inqView').attachPatternMatched(this._onObjectMatched, this);
            // },

            fnattachEvent: function () {
                //       
                ["dCol7", "dCol8", "dCot7",
                    "dCot8", "dpAD5", "dpDh1", "dpDh2",
                    "dpADt3", "dpADt4", "dpADt5", "dpADt4a",
                    "dpIA", "dpr"].forEach(function (item, index) {
                        that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                            if (e.keyCode !== 13 && e.keyCode !== 46 && e.keyCode !== 8) {
                                e.preventDefault();
                            }
                        });

                    });
            },

            _onObjectMatched: function (oEvent) {
                FlagInt = false;

                // CaseId = oEvent.getParameter('arguments').CaseId.toString();
                InqSource = oEvent.getParameter('arguments').InqSource;
                CaseId = (oEvent.getParameter('arguments').CaseId).toString();
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("-");
                    CaseId = CaseId.slice(0, index) + "/" + CaseId.slice(index + 1)
                }

                Uprn = oEvent.getParameter('arguments').Uprn.toString();
                if (!Uprn) {
                    Uprn = "";
                } else {
                    Uprn = Uprn.split("-")[0] + "-" + Uprn.split("-")[1] + "/" + Uprn.split("-")[2] + "/" + Uprn.split("-")[3] + "/" + Uprn.split("-")[4] + "/" + Uprn.split("-")[5] + "/" + Uprn.split("-")[6] + "/" + Uprn.split("-")[7] + "-" + Uprn.split("-")[8];
                }

                //Converting the format as per gateway call (/ is %2f)
                sCaseId = encodeURIComponent(CaseId.trim());
                sUprn = encodeURIComponent(Uprn.trim());
                // --------
                Pfid = oEvent.getParameter('arguments').Pfid.toString();


                //UAT changes ---28/10

                var date = new Date(); //new Date('2022', '1', '27')

                this.getView().getModel("oGlobalModel").setProperty("/maxDateMonthYr", new Date(date.getFullYear(), date.getMonth(), date.getDate()));


                attData = { results: [] };
                //Attachment model for "Internal"





                this.getView().byId("dpIA").setValueState("None");
                this.getView().byId("rYes").setValueState("None");
                this.getView().byId("rNo").setValueState("None");
                this.getView().byId("rInternal").setValueState("None");
                this.getView().byId("rExternal").setValueState("None");
                this.getView().byId("dpr").setValueState("None");

                that.oDataFetch(oEvent, sCaseId, Pfid, sUprn);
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

            onStartUpload: function (oEvent) {
                var oUploadCollection = this.getView().byId("UploadCollection");
                var cFiles = oUploadCollection.getItems().length;
                var uploadInfo = cFiles + " file(s)";

                if (cFiles > 0) {
                    oUploadCollection.upload();
                }
            },



            onBeforeUploadStarts: function (oEvent) {
                var oSlug = new UploadCollectionParameter({
                    name: "slug",
                    value: oEvent.getParameter("fileName")
                });
                oEvent.getParameters().addHeaderParameter(oSlug);
            },


            getAttachments: function () {

                sap.ui.core.BusyIndicator.show();



                if (CaseId == undefined) {
                    CaseId = '';
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                    //CaseId = CaseId;
                }

                if (Uprn == undefined) {
                    Uprn = '';
                } else {
                    Uprn = that.convertSlashToDash(Uprn);
                    // Uprn = Uprn;
                }

                var aFilter = [];

                aFilter.push(new Filter("CaseId", FilterOperator.EQ, CaseId));
                aFilter.push(new Filter("Uprn", FilterOperator.EQ, Uprn));
                aFilter.push(new Filter("Pernr", FilterOperator.EQ, Pfid));
                aFilter.push(new Filter("Identifier", FilterOperator.EQ, ""));
                aFilter.push(new Filter("FileName", FilterOperator.EQ, ""));

                //  that.getView().getModel().read("/AttachmentSet(CaseId='" + CaseId + "',Uprn='" + Uprn + "',Pernr='" + Pfid + "',Identifier='',FileName='')", {
                that.getView().getModel("INQ").read("/AttachmentSet", {
                    filters: aFilter,

                    success: function (oData) {

                        //Classifying Attachments
                        //sap.ui.core.BusyIndicator.hide();

                        var AttachModelData1 = { results: [] };
                        var AttachModelData2 = { results: [] };
                        var AttachModelData3 = { results: [] };
                        var AttachModelData4 = { results: [] };

                        AttachModel1 = new sap.ui.model.json.JSONModel();
                        AttachModel1.setData([]);
                        that.getView().setModel(AttachModel1, "AttachModel1");

                        //Attachment model for "External"
                        AttachModel2 = new sap.ui.model.json.JSONModel();
                        AttachModel2.setData([]);
                        that.getView().setModel(AttachModel2, "AttachModel2");

                        //Attachment model for "Presenting Officer"
                        AttachModel3 = new sap.ui.model.json.JSONModel();
                        AttachModel3.setData([]);
                        that.getView().setModel(AttachModel3, "AttachModel3");

                        //Attachment model for "CSOE/CSE"
                        AttachModel4 = new sap.ui.model.json.JSONModel();
                        AttachModel4.setData([]);
                        that.getView().setModel(AttachModel4, "AttachModel4");

                        if (oData.results.length > 0) {
                            for (let i = 0; i < oData.results.length; i++) {

                                if (oData.results[i].Identifier == "Internal") {
                                    AttachModelData1.results.push(oData.results[i]);

                                } else if (oData.results[i].Identifier == "External") {
                                    AttachModelData2.results.push(oData.results[i]);

                                } else if (oData.results[i].Identifier == "Presenting") {
                                    AttachModelData3.results.push(oData.results[i]);

                                } else if (oData.results[i].Identifier == "CSOE") {
                                    AttachModelData4.results.push(oData.results[i]);

                                }

                            }
                        }
                        //End


                        that.getView().getModel("AttachModel1").setData(AttachModelData1.results);
                        that.getView().getModel("AttachModel2").setData(AttachModelData2.results);
                        that.getView().getModel("AttachModel3").setData(AttachModelData3.results);
                        that.getView().getModel("AttachModel4").setData(AttachModelData4.results);

                        AttachModel1.updateBindings();
                        AttachModel1.refresh();

                        AttachModel2.updateBindings();
                        AttachModel2.refresh();

                        AttachModel3.updateBindings();
                        AttachModel3.refresh();

                        AttachModel4.updateBindings();
                        AttachModel4.refresh();


                        sap.ui.core.BusyIndicator.hide();

                    }.bind(this),
                    // error: function (oError) {
                    //     sap.ui.core.BusyIndicator.hide(0);
                    //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                    //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    //     } else {
                    //         var sMsg = $(oError.responseText).find('message').first().text();
                    //     }
                    //     sap.m.MessageBox.error(sMsg);
                    // }.bind(this)
                    error: (that._fBackEndInvocationError)
                });

            },



            onFileDeleted: function (oEvent) {
                ;
                var attachments = {};
                var oDataModel = this.getView().getModel("INQ");
                //  var CaseId = this.getView().getModel("oCaseModel").getProperty("/CaseId");

                if (oEvent.getSource().oBindingContexts.AttachModel1 !== undefined)
                    Identifier = "Internal"
                else if (oEvent.getSource().oBindingContexts.AttachModel2 !== undefined)
                    Identifier = "External"
                else if (oEvent.getSource().oBindingContexts.AttachModel3 !== undefined)
                    Identifier = "Presenting"
                else if (oEvent.getSource().oBindingContexts.AttachModel4 !== undefined)
                    Identifier = "CSOE"
                else {
                    Identifier = ""
                }
                if (CaseId == undefined) {
                    CaseId = '';
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                    //CaseId = CaseId;
                }

                if (Uprn == undefined) {
                    Uprn = '';
                } else {
                    Uprn = that.convertSlashToDash(Uprn);
                    // Uprn = Uprn;
                }


                var FileName = oEvent.getSource().getFileName();
                attachments.CaseId = CaseId;
                attachments.Uprn = Uprn;
                attachments.Pernr = Pfid;
                attachments.Identifier = Identifier;
                attachments.FileName = FileName;
                attachments.DeleteFlag = "X";

                if (CaseId) {
                    this.slug = CaseId + "|" + Uprn + "|" + Pfid + "|" + Identifier + "|" + FileName + "|" + "X";
                    var e = {
                        "x-csrf-token": oDataModel.getSecurityToken(),
                        slug: this.slug
                    }
                    jQuery.ajax({
                        type: "POST",
                        url: oDataModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: attachments,
                        async: false,
                        success: function (oData, response) {
                            that.getAttachments();
                        }.bind(this),
                        // error: function (oError) {
                        //     sap.ui.core.BusyIndicator.hide(0);
                        //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        //     } else {
                        //         var sMsg = $(oError.responseText).find('message').first().text();
                        //     }
                        //     sap.m.MessageBox.error(sMsg);
                        // }.bind(this)
                        error: (that._fBackEndInvocationError)
                    })
                }
            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }

                }

                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    this.onChange(oEvent);
                } else {
                }

                sap.m.MessageToast.show("File Selected");
                excelContent = [];
                that = this;

            },

            onChange: function (oEvent) {

                var oUploadCollection = oEvent.getSource();

                var oView = this.getView();
                var oModel = oView.getModel("INQ");
                var array = [];
                array.push(oEvent.getParameters().files[0]);
                oModel.refreshSecurityToken();
                // Header Token
                var oCustomerHeaderToken = new UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: oModel.getSecurityToken()
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                if (oEvent.getSource().getParent().getId().includes("pDisAction1") === true)
                    Identifier = "Internal"
                else if (oEvent.getSource().getParent().getId().includes("pDisAction3") === true)
                    Identifier = "External"
                else if (oEvent.getSource().getParent().getId().includes("pDisAction2") === true)
                    Identifier = "Presenting"

                else
                    Identifier = "CSOE"

                if (CaseId == undefined) {
                    CaseId = '';
                } else {
                    CaseId = that.convertSlashToDash(CaseId);
                    //CaseId = CaseId;
                }

                if (Uprn == undefined) {
                    Uprn = '';
                } else {
                    Uprn = that.convertSlashToDash(Uprn);
                    // Uprn = Uprn;
                }
                array[0].CaseId = CaseId;
                array[0].Uprn = Uprn;
                array[0].Pernr = Pfid;
                array[0].Identifier = Identifier;
                array[0].FileName = array[0].name;
                array[0].Size = array[0].size;
                array[0].MimeType = array[0].type;

                attData.results.push(array[0]);

            },

            //Different functions based on upload collection.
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

            convertSlashToDash: function (Slash) {
                return Slash.split("/").join("-");
            },

            fnGetPFData: function (oEvent) {
                //if (CaseId == undefined) {
                var InquiryData = that.getView().getModel("InquiryData");
                var Pernr = InquiryData.oData.Pernr;
                var pfid = oEvent.getSource().getValue();
                var spath = oEvent.getSource().getId()

                if (spath.includes("tActiontable2")) {
                    ent = 2;
                } else if (spath.includes("tActiontable1")) {
                    ent = 1;
                } else if (spath.includes("tActiontable3")) {
                    ent = 3;
                }
                var yArray = spath.split("-")
                var index = yArray[yArray.length - 1];

                rowContextPathz = index
                if (pfid != "") {
                    if (pfid != Pernr) {
                        sap.ui.core.BusyIndicator.show(0);
                        that.getView().getModel("INQ").read("/PernrDetSet(Pernr='" + pfid + "',CorruptPernr='" + Pernr + "')", {
                            success: function (oData, response) {
                                sap.ui.core.BusyIndicator.hide();
                                var oModel = that.getView().getModel("InquiryData");
                                that.getView().byId(spath).setValueState("None");
                                if (ent == 1) {
                                    oModel.oData.InqAuthSet.results[rowContextPathz].Ename = oData.EmpName;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].Cadre = oData.Cadre;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].Telnr = oData.Telnr;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].Branch = oData.Branch;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].IaZone = oData.Zone;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].BranchText = oData.BranchText;
                                    oModel.oData.InqAuthSet.results[rowContextPathz].ZoneText = oData.ZoneText;

                                } else if (ent == 2) {
                                    oModel.oData.PresenterSet.results[rowContextPathz].Ename = oData.EmpName;
                                    oModel.oData.PresenterSet.results[rowContextPathz].Cadre = oData.Cadre;
                                    oModel.oData.PresenterSet.results[rowContextPathz].Telnr = oData.Telnr;
                                    oModel.oData.PresenterSet.results[rowContextPathz].Branch = oData.Branch;
                                    oModel.oData.PresenterSet.results[rowContextPathz].PrZone = oData.Zone;
                                    oModel.oData.PresenterSet.results[rowContextPathz].BranchText = oData.BranchText;
                                    oModel.oData.PresenterSet.results[rowContextPathz].ZoneText = oData.ZoneText;

                                }

                                var oBinding = that.getView().byId("tActiontable1").getBinding("items");
                                oModel.refresh();
                                oModel.updateBindings();

                            }.bind(this),
                            // error: function (oError, response) {
                            //     sap.ui.core.BusyIndicator.hide(0);
                            //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                            //     } else {
                            //         var sMsg = $(oError.responseText).find('message').first().text();
                            //     }
                            //     sap.m.MessageBox.error(sMsg);
                            // }.bind(this)
                            error: (that._fBackEndInvocationError)
                        });
                    } else {
                        sap.m.MessageBox.show("The PFID cannot be same for Internal Authority or Presenting Officer, If the case is filed against him", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        that.getView().byId(spath).setValue();
                        return 0;
                    }
                }
            },


            fnChnageRev: function (oEvent) {

                // if (FlagInt === true) {
                //     FlagInt = false;
                //     return;

                // }
                // else {

                var oSelButton = oEvent.getSource().getId().split("--")[2];

                var isSelected = oEvent.mParameters.selected;
                var oth1 = that.getView().byId("rInternal").getSelected();
                var oth2 = that.getView().byId("rExternal").getSelected();

                if (oth1 == true || oth2 == true) {
                    that.getView().byId("rExternal").setValueState("None");
                    that.getView().byId("rInternal").setValueState("None");
                }

                // if (oSelButton === "rExternal") {
                //     this.getView().byId("foc1").setSelectedIndex(1);
                // }
                // if (oSelButton === "rInternal") {
                //     this.getView().byId("foc1").setSelectedIndex(0);
                // }
                if (oSelButton == "rExternal") {



                    // that.getView().byId("lpfid").setRequired(true);
                    // that.getView().byId("lpfid1").setRequired(true);
                    // that.getView().byId("lexdt").setRequired(true);

                    // that.getView().byId("ipfd").setVisible(true);
                    // that.getView().byId("dEsd").setVisible(true);
                    // that.getView().byId("dEed").setVisible(true);
                    // that.getView().byId("lpfid").setVisible(true);
                    // that.getView().byId("lpfid1").setVisible(true);
                    // that.getView().byId("lexdt").setVisible(true);

                    that.getView().byId("tb3").setVisible(true);
                    that.getView().byId("pDisAction3").setVisible(true);

                    that.getView().byId("tb1").setVisible(false);
                    that.getView().byId("pDisAction1").setVisible(false);


                    //-----UAT--01/11
                    that.getView().byId("rInternal").setSelected(false);
                    that.getView().byId("rExternal").setSelected(true);

                    that.getView().byId("rInl2").setSelected(false);
                    that.getView().byId("rInl3").setSelected(false);
                    that.getView().byId("rInl3a").setSelected(false);
                    that.getView().byId("rInl4").setSelected(false);

                    var coreModel = that.getView().getModel("InquiryData");
                    // coreModel.oData.InqAuthSet.results[0].Seqno = 1;
                    // coreModel.oData.InqAuthSet.results[0].Pernr = "";
                    // coreModel.oData.InqAuthSet.results[0].Ename = "";
                    // coreModel.oData.InqAuthSet.results[0].Cadre = "";
                    // coreModel.oData.InqAuthSet.results[0].Telnr = "";
                    // coreModel.oData.InqAuthSet.results[0].Branch = "";
                    // coreModel.oData.InqAuthSet.results[0].IaZone = "";
                    // coreModel.oData.InqAuthSet.results[0].StartDate = null;
                    // coreModel.oData.InqAuthSet.results[0].EndDate = null;
                    // coreModel.oData.InqAuthSet.results[0].CaseId = "";

                    var i2002 = 1;
                    for (i2002 = 1; i2002 < coreModel.oData.InqAuthSet.results.length; i2002++) {
                        if (that.getView().byId("iCol" + i2002) != undefined) {
                            that.getView().byId("iCol" + i2002).setValue("");
                        }
                    };
                    coreModel.refresh();
                    coreModel.updateBindings();


                }
                else {
                    // that.getView().byId("lpfid").setRequired(false);
                    // that.getView().byId("lpfid1").setRequired(false);
                    // that.getView().byId("lexdt").setRequired(false);
                    that.getView().byId("tb1").setVisible(true);
                    that.getView().byId("pDisAction1").setVisible(true);
                    that.getView().byId("tb3").setVisible(false);
                    that.getView().byId("pDisAction3").setVisible(false);

                    //---UAT----31/10
                    that.getView().byId("rInternal").setSelected(true);
                    that.getView().byId("rExternal").setSelected(false);


                    // that.getView().byId("ipfd").setVisible(false);
                    // that.getView().byId("dEsd").setVisible(false);
                    // that.getView().byId("dEed").setVisible(false);
                    // that.getView().byId("lpfid").setVisible(false);
                    // that.getView().byId("lpfid1").setVisible(false);
                    // that.getView().byId("lexdt").setVisible(false);


                    //     ["ipfd", "dEsd", "dEed"].forEach(function (item) {

                    //         that.getView().byId(item).setValueState("None");
                    //         that.getView().byId(item).setValue("");
                    // });

                    // }
                    // FlagInt = false;

                }

            },


            //--UAT--02/11--to set the Internal Table visible in case of any of the below radio button selected
            fnChnageRevInt: function () {
                // FlagInt = true;

                // that.getView().byId("tb1").setVisible(true);
                // that.getView().byId("pDisAction1").setVisible(true);
                // that.getView().byId("tb3").setVisible(false);
                // that.getView().byId("pDisAction3").setVisible(false);

                // //---UAT----31/10
                // that.getView().byId("rInternal").setSelected(true);
                // that.getView().byId("rExternal").setSelected(false);


            },

            // ----------UAT 3 26/11

            validateDateValuePreli: function (oEvent) {
                debugger;
                var PreDate = this.DateFormat(oEvent.getSource().getDateValue());
                if (this.getView().byId("tActiontable2").getItems().length > 0) {
                    var len = this.getView().byId("tActiontable2").getItems().length;
                    var sDate = this.DateFormat(this.getView().byId("tActiontable2").getItems()[len - 1].getCells()[6].getDateValue());
                    if (sDate > PreDate) {

                        sap.m.MessageBox.show("Preliminary Date cannot be less than Start Date of IA/EA/PO. ", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        oEvent.getSource().setValueState("Error");
                        oEvent.getSource().setValue(null);
                        return;
                    }
                }
                else if (this.getView().byId("tActiontable1").getItems().length > 0) {
                    var len = this.getView().byId("tActiontable1").getItems().length;
                    var sDate = this.DateFormat(this.getView().byId("tActiontable1").getItems()[len - 1].getCells()[6].getDateValue());
                    if (sDate > PreDate) {

                        sap.m.MessageBox.show("Preliminary Date cannot be less than Start Date of IA/EA/PO. ", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        oEvent.getSource().setValueState("Error");
                        oEvent.getSource().setValue(null);
                        return;
                    }
                }
                else if (this.getView().byId("tActiontable3").getItems().length > 0) {
                    var len = this.getView().byId("tActiontable3").getItems().length;
                    var sDate = this.DateFormat(this.getView().byId("tActiontable3").getItems()[len - 1].getCells()[1].getDateValue());
                    if (sDate > PreDate) {

                        sap.m.MessageBox.show("Preliminary Date cannot be less than Start Date of IA/EA/PO. ", {
                            icon: sap.m.MessageBox.Icon.error,
                            title: "Error"
                        });
                        oEvent.getSource().setValueState("Error");
                        oEvent.getSource().setValue(null);
                        return;
                    }

                }
                this.validateDateValue(oEvent);
            },


            //-----------UAT changes 28/10

            validateDateValue: function (oEvent) {  // validation for all Dates in Sequence
                var that = this;
                var mandFields = ["dpAD5", "dpDh2", "dpADt3", "dpADt4", "dpADt4a",
                    "dpADt5", "dpIA", "dpr"];
                var selectedId = oEvent.getSource().getId().split("--")[oEvent.getSource().getId().split("--").length - 1];

                for (var i = 0; i < mandFields.length; i++) {
                    var dateInput = that.getView().byId(mandFields[i]).getDateValue();
                    if (selectedId === mandFields[i]) {
                        for (var j = i; j < mandFields.length - 1; j++) {
                            that.getView().byId(mandFields[i]).setValueState("None");
                            if (that.getView().byId(mandFields[j + 1]).getVisible() === true) {
                                that.getView().byId(mandFields[j + 1]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                                that.getView().byId(mandFields[j + 1]).setValue(null);
                            }
                            else {
                                that.getView().byId(mandFields[j + 2]).setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                                that.getView().byId(mandFields[j + 2]).setValue(null);
                            }


                        }
                        for (var k = i; k > 0; k--) {
                            that.getView().byId(mandFields[k - 1]).setMinDate(new Date('1900', '01', '01'));
                            if (dateInput < that.getView().byId(mandFields[k - 1]).getDateValue()) {
                                sap.m.MessageBox.show("Date entered cannot be greater than the previous dates. Either correct entered date or correct the previous date and enter all the dates again.", {
                                    icon: sap.m.MessageBox.Icon.error,
                                    title: "Error"
                                });
                                this.getView().byId(mandFields[i]).setValueState("Error");
                                this.getView().byId(mandFields[i]).setValue(null);
                                break;
                            }
                            else {
                                this.getView().byId(mandFields[i]).setValueState("None");
                            }
                        }
                    }
                }


            },



            oDataFetch: function (oEvent, sCaseId, Pfid, sUprn) {
                if (sCaseId == undefined) {
                    sCaseId = '';
                }
                if (sCaseId != "") {

                    sap.ui.core.BusyIndicator.show(0);
                    that.getView().getModel("INQ").read("/InquiryAuthPOFormSet(CaseId='" + sCaseId + "',Pernr='" + Pfid + "',Uprn='" + sUprn + "')", {
                        urlParameters: {
                            "$expand": "InqAuthSet,PresenterSet,ExternalSet"
                        },
                        success: function (oData, response) {
                            sap.ui.core.BusyIndicator.hide();
                            var InquiryData = new sap.ui.model.json.JSONModel(oData);
                            InquiryData.setDefaultBindingMode("TwoWay");
                            that.getView().setModel(InquiryData, "InquiryData");

                            if (oData.CaseStatus == "Inquiry") {
                                this.getView().getModel("oGlobalModel").setProperty("/editable", true);
                                this.byId("btnSave").setVisible(true);
                                this.byId("btnuprn").setVisible(true);
                                this.getView().getModel("oGlobalModel").setProperty("/uploadButtonInvisible", false);
                            }
                            else {
                                this.getView().getModel("oGlobalModel").setProperty("/editable", false);
                                this.byId("btnSave").setVisible(false);
                                this.byId("btnuprn").setVisible(false);
                                this.getView().getModel("oGlobalModel").setProperty("/uploadButtonInvisible", true);

                            }

                            //--------------28/10
                            if (oData.LastHearingDate !== null && oData.LastHearingDate !== "") {
                                var dateInput = oData.LastHearingDate;
                                that.getView().byId("dpDh2").setMinDate(new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
                            }

                            //UAT3
                            OffcMemoDate = oData.OffcMemoDate;
                            ChargeSheetDate = oData.ChargeSheetDate;

                            var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                                pattern: "dd/MM/yyyy",
                            });
                            if (OffcMemoDate !== null && OffcMemoDate !== "") {
                                OffcMemoDateFormatted = oFormatDate.format(OffcMemoDate);
                            }


                            if (ChargeSheetDate !== null && ChargeSheetDate !== "") {
                                ChargeSheetDateFormatted = oFormatDate.format(ChargeSheetDate);
                            }

                            var oth1 = that.getView().byId("rInternal").getSelected();
                            var oth2 = that.getView().byId("rExternal").getSelected();

                            if (oth2 == true) {

                                that.getView().byId("tb1").setVisible(false);
                                that.getView().byId("pDisAction1").setVisible(false);
                                that.getView().byId("tb3").setVisible(true);
                                that.getView().byId("pDisAction3").setVisible(true);
                            }
                            else if (oth1 == true) {
                                // that.getView().byId("lpfid").setRequired(false);
                                // that.getView().byId("lpfid1").setRequired(false);
                                // that.getView().byId("lexdt").setRequired(false);
                                that.getView().byId("tb1").setVisible(true);
                                that.getView().byId("pDisAction1").setVisible(true);

                                that.getView().byId("tb3").setVisible(false);
                                that.getView().byId("pDisAction3").setVisible(false);
                            }

                            var Predate = oData.PreliminaryHearingDate;

                            if (Predate != null && Predate != "") {

                                that.getView().byId("dpAD5").setEditable(false);
                                that.getView().byId("PreHear").setVisible(true);
                                that.getView().byId("PreHeNo").setVisible(true);
                                that.getView().byId("dpDh1").setVisible(true);
                                that.getView().byId("rInh1").setVisible(true);
                                that.getView().byId("dpDh2").setVisible(true);

                            }

                            if (Predate == null && Predate == "") {

                                that.getView().byId("dpAD5").setEditable(true);
                                that.getView().byId("PreHear").setVisible(false);
                                that.getView().byId("PreHeNo").setVisible(false);
                                that.getView().byId("dpDh1").setVisible(false);
                                that.getView().byId("rInh1").setVisible(false);
                                that.getView().byId("dpDh2").setVisible(false);

                            }

                            var date = new Date();

                            if (this.getView().byId("tActiontable1").getItems().length > 0) {
                                for (var i = 0; i < this.getView().byId("tActiontable1").getItems().length; i++) {
                                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                                        ;
                                        this.getView().byId("tActiontable1").getItems()[i].getCells()[6].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                                    }
                                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                                        this.getView().byId("tActiontable1").getItems()[i].getCells()[6].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                                    }
                                    this.getView().byId("tActiontable1").getItems()[i].getCells()[6].setMaxDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                                }
                            }
                            if (this.getView().byId("tActiontable2").getItems().length > 0) {
                                for (var i = 0; i < this.getView().byId("tActiontable2").getItems().length; i++) {
                                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                                        ;
                                        this.getView().byId("tActiontable2").getItems()[i].getCells()[6].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                                    }
                                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                                        this.getView().byId("tActiontable2").getItems()[i].getCells()[6].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                                    }
                                    this.getView().byId("tActiontable2").getItems()[i].getCells()[6].setMaxDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                                }
                            }
                            if (this.getView().byId("tActiontable3").getItems().length > 0) {

                                for (var i = 0; i < this.getView().byId("tActiontable3").getItems().length; i++) {
                                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                                        ;
                                        this.getView().byId("tActiontable3").getItems()[i].getCells()[1].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                                    }
                                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                                        this.getView().byId("tActiontable3").getItems()[i].getCells()[1].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                                    }
                                    this.getView().byId("tActiontable3").getItems()[i].getCells()[1].setMaxDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));

                                }
                            }

                            that.getAttachments();

                        }.bind(this),
                        // error: function (oError, response) {
                        //     sap.ui.core.BusyIndicator.hide(0);
                        //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        //     } else {
                        //         var sMsg = $(oError.responseText).find('message').first().text();
                        //     }
                        //     sap.m.MessageBox.error(sMsg);
                        // }.bind(this)
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            fnAddRow1: function (oEvent) {
                var oModSch = '/InqAuthSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModelData = that.getView().getModel("InquiryData").getProperty(oModSch);
                var len = oModelData.length;
                var lineno = len + 1;

                if (lineno > 5)
                    return;

                oModelData.push({
                    CaseId: CaseId,
                    Seqno: lineno,
                    Pernr: '',
                    Ename: '',
                    Telnr: '',
                    Branch: '',
                    IaZone: '',
                    StartDate: null,
                    EndDate: null
                });
                var oBinding = that.getView().byId("tActiontable1").getBinding("items");

                coreModel.refresh();
                coreModel.updateBindings();

                for (var i = 0; i < this.getView().byId("tActiontable1").getItems().length; i++) {
                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                        this.getView().byId("tActiontable1").getItems()[i].getCells()[6].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                    }
                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                        this.getView().byId("tActiontable1").getItems()[i].getCells()[6].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                    }

                }

            },

            fnDelRow1: function (oEvent) {
                var oModSch = '/InqAuthSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModel = that.getView().getModel("InquiryData");//.getProperty(oModSch);  
                var length = oModel.oData.InqAuthSet.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.InquiryData.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);

                if (index == 0 && oModel.oData.InqAuthSet.results.length == 1) {
                    oModel.oData.InqAuthSet.results[index].CaseId = CaseId;
                    oModel.oData.InqAuthSet.results[index].Pernr = '';
                    oModel.oData.InqAuthSet.results[index].Seqno = 1;
                    oModel.oData.InqAuthSet.results[index].Ename = '';
                    oModel.oData.InqAuthSet.results[index].Cadre = '';
                    oModel.oData.InqAuthSet.results[index].Telnr = "";
                    oModel.oData.InqAuthSet.results[index].Branch = "";
                    oModel.oData.InqAuthSet.results[index].IaZone = "";
                    oModel.oData.InqAuthSet.results[index].StartDate = null;
                    oModel.oData.InqAuthSet.results[index].EndDate = null;
                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.InqAuthSet.results[i] = oModel.oData.InqAuthSet.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.InqAuthSet.results.splice(index, 1)
                    else
                        oModel.oData.InqAuthSet.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.InqAuthSet.results.length; i++) {
                        oModel.oData.InqAuthSet.results[i].Seqno = i + 1;
                    }
                }

                coreModel.refresh();
                coreModel.updateBindings();

            },


            fnAddRow2: function (oEvent) {
                var oModSch = '/PresenterSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModelData = that.getView().getModel("InquiryData").getProperty(oModSch);
                var len = oModelData.length;
                var lineno = len + 1;

                if (lineno > 5)
                    return;

                oModelData.push({
                    CaseId: CaseId,
                    Seqno: lineno,
                    Pernr: '',
                    Ename: '',
                    Telnr: '',
                    Branch: '',
                    PrZone: '',
                    StartDate: null,
                    EndDate: null
                });
                coreModel.refresh();
                coreModel.updateBindings();
                var oBinding = that.getView().byId("tActiontable2").getBinding("items");
                for (var i = 0; i < this.getView().byId("tActiontable2").getItems().length; i++) {
                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                        this.getView().byId("tActiontable2").getItems()[i].getCells()[6].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                    }
                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                        this.getView().byId("tActiontable2").getItems()[i].getCells()[6].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                    }

                }



            },

            fnDelRow2: function (oEvent) {
                var oModSch = '/PresenterSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModel = that.getView().getModel("InquiryData");//.getProperty(oModSch);  
                var length = oModel.oData.PresenterSet.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.InquiryData.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);

                if (index == 0 && oModel.oData.PresenterSet.results.length == 1) {
                    oModel.oData.PresenterSet.results[index].CaseId = CaseId;
                    oModel.oData.PresenterSet.results[index].Pernr = '';
                    oModel.oData.PresenterSet.results[index].Seqno = 1;
                    oModel.oData.InqAuthSet.results[index].Cadre = '';
                    oModel.oData.PresenterSet.results[index].Ename = '';
                    oModel.oData.PresenterSet.results[index].Telnr = "";
                    oModel.oData.PresenterSet.results[index].Branch = "";
                    oModel.oData.PresenterSet.results[index].PrZone = "";
                    oModel.oData.PresenterSet.results[index].StartDate = null;
                    oModel.oData.PresenterSet.results[index].EndDate = null;
                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.PresenterSet.results[i] = oModel.oData.PresenterSet.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.PresenterSet.results.splice(index, 1)
                    else
                        oModel.oData.PresenterSet.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.PresenterSet.results.length; i++) {
                        oModel.oData.PresenterSet.results[i].Seqno = i + 1;
                    }
                }

                coreModel.refresh();
                coreModel.updateBindings();

            },
            // functions for external authority new changes SOA:PD: 4-10-2022
            fnAddRow3: function (oEvent) {
                var oModSch = '/ExternalSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModelData = that.getView().getModel("InquiryData").getProperty(oModSch);
                var len = oModelData.length;
                var lineno = len + 1;

                if (lineno > 5)
                    return;

                oModelData.push({
                    CaseId: CaseId,
                    Seqno: lineno,
                    Pernr: '',
                    ExtIaname: '',
                    // Telnr: '',
                    // Branch:'',
                    // PrZone:'',
                    ExtStartDateAppntmnt: null,
                    ExtEndDateAppntmnt: null
                });

                coreModel.refresh();
                coreModel.updateBindings();

                var oBinding = that.getView().byId("tActiontable3").getBinding("items");
                for (var i = 0; i < this.getView().byId("tActiontable3").getItems().length; i++) {
                    if (OffcMemoDate != null && OffcMemoDate !== "") {
                        this.getView().byId("tActiontable3").getItems()[i].getCells()[1].setMinDate(new Date(OffcMemoDate.getFullYear(), OffcMemoDate.getMonth(), OffcMemoDate.getDate()));
                    }
                    else if (ChargeSheetDate != null && ChargeSheetDate !== "") {
                        this.getView().byId("tActiontable3").getItems()[i].getCells()[1].setMinDate(new Date(ChargeSheetDate.getFullYear(), ChargeSheetDate.getMonth(), ChargeSheetDate.getDate()));
                    }

                }


            },

            fnDelRow3: function (oEvent) {
                var oModSch = '/ExternalSet/results/';
                var coreModel = that.getView().getModel("InquiryData");
                var oModel = that.getView().getModel("InquiryData");//.getProperty(oModSch);  
                var length = oModel.oData.ExternalSet.results.length;
                var lineno = length + 1;
                var id = oEvent.getSource().getId();
                var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.InquiryData.sPath;
                var Id = sPath1.split("/");
                var Id1 = Id[1];
                var index = Number(Id[3]);

                if (index == 0 && oModel.oData.ExternalSet.results.length == 1) {
                    oModel.oData.ExternalSet.results[index].CaseId = CaseId;
                    oModel.oData.ExternalSet.results[index].Pernr = '';
                    oModel.oData.ExternalSet.results[index].Seqno = 1;
                    // oModel.oData.InqAuthSet.results[index].Cadre = '';
                    oModel.oData.ExternalSet.results[index].ExtIaname = '';
                    // oModel.oData.ExternalSet.results[index].Telnr = "";
                    // oModel.oData.ExternalSet.results[index].Branch = "";
                    // oModel.oData.ExternalSet.results[index].PrZone = "";
                    oModel.oData.ExternalSet.results[index].ExtStartDateAppntmnt = null;
                    oModel.oData.ExternalSet.results[index].ExtEndDateAppntmnt = null;
                }
                else {
                    for (var i = index; i < length; i++) {
                        if (i != length - 1) {
                            oModel.oData.ExternalSet.results[i] = oModel.oData.ExternalSet.results[i + 1]
                        }
                    }

                    if (index == length - 1)
                        oModel.oData.ExternalSet.results.splice(index, 1)
                    else
                        oModel.oData.ExternalSet.results.splice(length - 1, 1);

                    for (var i = 0; i < oModel.oData.ExternalSet.results.length; i++) {
                        oModel.oData.ExternalSet.results[i].Seqno = i + 1;
                    }
                }

                coreModel.refresh();
                coreModel.updateBindings();

            },


            fnCheckMandSch3: function () {
                var errFlag = 0;
                that.getView().byId("tActiontable3").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (cell.sId.includes("dEed")) {
                            //dont chk mant field

                        }
                        else {
                            if (//that.getView().byId("iCoE1").getEnabled() == false
                                that.getView().byId("dEsd").getEnabled() == false
                                // that.getView().byId("dCoE8").getEnabled() == false
                            ) {
                                //do not check
                            } else {
                                if (typeof cell.getEnabled === 'function') {
                                    if (typeof cell.getValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getValue().trim() === "" || cell.getValue().trim() === "00000000") {
                                            if (!cell.sId.includes('dEed')) {
                                                //not a mandatory field
                                                // that.fnOnSetValueState(cell.sId, "e", "", "i");
                                                // errFlag = 1;
                                            }
                                        }
                                        else if (cell.getValueState() == "Error") {
                                            var text = cell.getValueStateText();
                                            that.fnOnSetValueState(cell.sId, "e", text, "i");
                                            errFlag = 1;
                                        }
                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "i");
                                        }
                                    }
                                    else if (typeof cell.getDateValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getDateValue() === null) {
                                            that.fnOnSetValueState(cell.sId, "e", "", "d");
                                            errFlag = 1;
                                        }
                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "d");
                                        }
                                    }
                                }
                            }
                        }
                    })
                })
                return errFlag;
            },
            //New changes end : PD 4-10-2022
            fnCheckMandSch1: function () {
                var errFlag = 0;
                that.getView().byId("tActiontable1").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (cell.sId.includes("dCol8")) {
                            //dont chk mant field

                        }
                        else {
                            if (that.getView().byId("iCol1").getEnabled() == false &&
                                that.getView().byId("dCol7").getEnabled() == false
                                //  that.getView().byId("dCol8").getEnabled() == false
                            ) {
                                //do not check
                            } else {
                                if (typeof cell.getEnabled === 'function') {
                                    if (typeof cell.getValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getValue().trim() === "" || cell.getValue().trim() === "00000000") {

                                            that.fnOnSetValueState(cell.sId, "e", "", "i");
                                            errFlag = 1;

                                        }
                                        else if (cell.getValueState() == "Error") {
                                            var text = cell.getValueStateText();
                                            that.fnOnSetValueState(cell.sId, "e", text, "i");
                                            errFlag = 1;
                                        }
                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "i");
                                        }
                                    }
                                    else if (typeof cell.getDateValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getDateValue() === null) {
                                            that.fnOnSetValueState(cell.sId, "e", "", "d");
                                            errFlag = 1;
                                        }
                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "d");
                                        }
                                    }
                                }
                            }
                        }
                    })
                })
                return errFlag;
            },

            fnCheckMandSch2: function () {
                var errFlag = 0;
                that.getView().byId("tActiontable2").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {
                        if (cell.sId.includes("dCot8")) {
                            //dont chk mant field

                        }
                        else {
                            if (that.getView().byId("iCot1").getEnabled() == false &&
                                that.getView().byId("dCot7").getEnabled() == false
                                // that.getView().byId("dCot8").getEnabled() == false
                            ) {
                                //do not check
                            } else {
                                if (typeof cell.getEnabled === 'function') {
                                    if (typeof cell.getValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getValue().trim() === "" || cell.getValue().trim() === "00000000") {

                                            that.fnOnSetValueState(cell.sId, "e", "", "i");
                                            errFlag = 1;

                                        }
                                        else if (cell.getValueState() == "Error") {
                                            var text = cell.getValueStateText();
                                            that.fnOnSetValueState(cell.sId, "e", text, "i");
                                            errFlag = 1;
                                        }
                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "i");
                                        }
                                    }
                                    else if (typeof cell.getDateValue === 'function' && cell.getEnabled() == true) {
                                        if (cell.getDateValue() === null) {

                                            that.fnOnSetValueState(cell.sId, "e", "", "d");
                                            errFlag = 1;
                                        }

                                        else {
                                            that.fnOnSetValueState(cell.sId, "", "", "d");
                                        }
                                    }
                                }
                            }
                        }
                    })
                })
                return errFlag;
            },



            fnOnSetValueState: function (id, valueState, stateText, controlType) {

                if (valueState == "") {
                    valueState = "None"
                    stateText = "";
                }
                else {
                    valueState = "Error";
                }
                switch (controlType) {
                    case 'i':
                    case 'd':
                        that.getView().byId(id).setValueState(valueState);
                        that.getView().byId(id).setValueStateText(stateText);
                        // that.getView().byId(id).setTooltip(stateText);
                        break;
                }
            },

            //-----UAT--31/10
            fnValueStateNone: function (oEvent) {
                oEvent.getSource().setValueState("None");
            },

            fnAddDate: function () {

            },
            dateForSap: function (inDate) {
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
            },

            onCreate: function (InputFlag, oEvent) {
                //Attachment
                sap.ui.core.BusyIndicator.show();
                var attacharry = [];
                var data = attData.results;
                // var Uploaddata = this.getView().byId("UploadCollection").getItems();
                var oServiceModel = that.getView().getModel("INQ");
                if (data.length > 0) {

                    for (var i = 0; i < data.length; i++) {
                        var obj = data[i];
                        attacharry.push(obj);

                    }
                    for (var i in attacharry) {
                        this.slug = attacharry[i].CaseId + "|" + attacharry[i].Uprn + "|" + attacharry[i].Pernr + "|" + attacharry[i].Identifier + "|" + attacharry[i].FileName + "|" + "";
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

                                // sReqId = "";

                            },
                            error: function (error, response) {

                            }

                        })
                    }
                }

                //-------End Attachment

                var SubModel = that.getView().getModel("InquiryData");
                var jModel = new sap.ui.model.json.JSONModel();
                var sData = SubModel.getJSON();
                jModel.setJSON(sData);

                for (var i = 0; i < jModel.oData.InqAuthSet.results.length; i++) {
                    if (jModel.oData.InqAuthSet.results[i].StartDate != "" && jModel.oData.InqAuthSet.results[i].StartDate != null)
                        jModel.oData.InqAuthSet.results[i].StartDate = that.dateForSap(jModel.oData.InqAuthSet.results[i].StartDate);
                    else
                        jModel.oData.InqAuthSet.results[i].StartDate = null;

                    if (jModel.oData.InqAuthSet.results[i].EndDate != "" && jModel.oData.InqAuthSet.results[i].EndDate != null)
                        jModel.oData.InqAuthSet.results[i].EndDate = that.dateForSap(jModel.oData.InqAuthSet.results[i].EndDate);
                    else
                        jModel.oData.InqAuthSet.results[i].EndDate = null;
                    jModel.oData.InqAuthSet.results[i].CaseId = jModel.oData.CaseId;
                    // jModel.oData.InqAuthSet.results[i].Pernr = jModel.oData.CaseId;
                }

                for (var i = 0; i < jModel.oData.PresenterSet.results.length; i++) {
                    if (jModel.oData.PresenterSet.results[i].StartDate != "" && jModel.oData.PresenterSet.results[i].StartDate != null)
                        jModel.oData.PresenterSet.results[i].StartDate = that.dateForSap(jModel.oData.PresenterSet.results[i].StartDate);
                    else
                        jModel.oData.PresenterSet.results[i].StartDate = null;

                    if (jModel.oData.PresenterSet.results[i].EndDate != "" && jModel.oData.PresenterSet.results[i].EndDate != null)
                        jModel.oData.PresenterSet.results[i].EndDate = that.dateForSap(jModel.oData.PresenterSet.results[i].EndDate);
                    else
                        jModel.oData.PresenterSet.results[i].EndDate = null;
                    jModel.oData.PresenterSet.results[i].CaseId = jModel.oData.CaseId;
                }

                for (var i = 0; i < jModel.oData.ExternalSet.results.length; i++) {
                    if (jModel.oData.ExternalSet.results[i].ExtStartDateAppntmnt != "" && jModel.oData.ExternalSet.results[i].ExtStartDateAppntmnt != null)
                        jModel.oData.ExternalSet.results[i].ExtStartDateAppntmnt = that.dateForSap(jModel.oData.ExternalSet.results[i].ExtStartDateAppntmnt);
                    else
                        jModel.oData.ExternalSet.results[i].ExtStartDateAppntmnt = null;

                    if (jModel.oData.ExternalSet.results[i].ExtEndDateAppntmnt != "" && jModel.oData.ExternalSet.results[i].ExtEndDateAppntmnt != null)
                        jModel.oData.ExternalSet.results[i].ExtEndDateAppntmnt = that.dateForSap(jModel.oData.ExternalSet.results[i].ExtEndDateAppntmnt);
                    else
                        jModel.oData.ExternalSet.results[i].ExtEndDateAppntmnt = null;

                    jModel.oData.ExternalSet.results[i].CaseId = jModel.oData.CaseId;
                }

                if (jModel.oData.PreliminaryHearingDate != "" && jModel.oData.PreliminaryHearingDate != null)
                    jModel.oData.PreliminaryHearingDate = that.dateForSap(jModel.oData.PreliminaryHearingDate);
                else
                    jModel.oData.PreliminaryHearingDate = null;



                if (jModel.oData.OperatnPartOverDate != "" && jModel.oData.OperatnPartOverDate != null)
                    jModel.oData.OperatnPartOverDate = that.dateForSap(jModel.oData.OperatnPartOverDate);
                else
                    jModel.oData.OperatnPartOverDate = null;

                if (jModel.oData.ArgmntOfCSECSOEDate != "" && jModel.oData.ArgmntOfCSECSOEDate != null)
                    jModel.oData.ArgmntOfCSECSOEDate = that.dateForSap(jModel.oData.ArgmntOfCSECSOEDate);
                else
                    jModel.oData.ArgmntOfCSECSOEDate = null;

                if (jModel.oData.ArgmntCasePoCalledDate != "" && jModel.oData.ArgmntCasePoCalledDate != null)
                    jModel.oData.ArgmntCasePoCalledDate = that.dateForSap(jModel.oData.ArgmntCasePoCalledDate);
                else
                    jModel.oData.ArgmntCasePoCalledDate = null;

                if (jModel.oData.IaFindingsRcvdDate != "" && jModel.oData.IaFindingsRcvdDate != null)
                    jModel.oData.IaFindingsRcvdDate = that.dateForSap(jModel.oData.IaFindingsRcvdDate);
                else
                    jModel.oData.IaFindingsRcvdDate = null;

                if (jModel.oData.SayIaFndgsDafndgsDate != "" && jModel.oData.SayIaFndgsDafndgsDate != null)
                    jModel.oData.SayIaFndgsDafndgsDate = that.dateForSap(jModel.oData.SayIaFndgsDafndgsDate);
                else
                    jModel.oData.SayIaFndgsDafndgsDate = null;

                if (jModel.oData.DateOfRcptIafndgsDafndgs != "" && jModel.oData.DateOfRcptIafndgsDafndgs != null)
                    jModel.oData.DateOfRcptIafndgsDafndgs = that.dateForSap(jModel.oData.DateOfRcptIafndgsDafndgs);
                else
                    jModel.oData.DateOfRcptIafndgsDafndgs = null;

                if (jModel.oData.LastHearingDate != "" && jModel.oData.LastHearingDate != null)
                    jModel.oData.LastHearingDate = that.dateForSap(jModel.oData.LastHearingDate);
                else
                    jModel.oData.LastHearingDate = null;

                if (jModel.oData.NextHearingDate != "" && jModel.oData.NextHearingDate != null)
                    jModel.oData.NextHearingDate = that.dateForSap(jModel.oData.NextHearingDate);
                else
                    jModel.oData.NextHearingDate = null;
                //------UAT4----30/11
                if (jModel.oData.ChargeSheetDate != "" && jModel.oData.ChargeSheetDate != null)
                    jModel.oData.ChargeSheetDate = that.dateForSap(jModel.oData.ChargeSheetDate);
                else
                    jModel.oData.ChargeSheetDate = null;

                if (jModel.oData.OffcMemoDate != "" && jModel.oData.OffcMemoDate != null)
                    jModel.oData.OffcMemoDate = that.dateForSap(jModel.oData.OffcMemoDate);
                else
                    jModel.oData.OffcMemoDate = null;



                if (that.getView().byId("rYes").getSelected() == true) {
                    jModel.oData.SayIaFndgsDafndgs = '1';
                } if (that.getView().byId("rNo").getSelected() == true) {
                    jModel.oData.SayIaFndgsDafndgs = '2';
                }
                if (that.getView().byId("rInternal").getSelected() == true) {
                    jModel.oData.InqAuthority = '1';
                }
                if (that.getView().byId("rExternal").getSelected() == true) {
                    jModel.oData.InqAuthority = '2';
                }
                //  if (that.getView().byId("cb5").getSelected() == true) {
                //     jModel.oData.FraudByCustomer = 'X';
                // }
                // if (that.getView().byId("cb6").getSelected() == true) {
                //     jModel.oData.FraudByOutsiders = 'X';
                // }
                jModel.oData.Actiontype = InputFlag;

                jModel.oData.InquirySource = InqSource;


                sap.ui.core.BusyIndicator.show();
                this.getView().getModel("INQ").create("/InquiryAuthPOFormSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);

                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact").length;
                        if (oData.Actiontype == "IS") {
                            var e = '';

                            sap.m.MessageBox.show("Form has been saved successfully ", {
                                icon: sap.m.MessageBox.Icon.success,
                                title: "Success"
                            });
                            //  that.getAttachments();
                            that.oDataFetch(oEvent, sCaseId, Pfid, sUprn);
                            return 0;
                        } else if (oData.Actiontype == "IC") {
                            sap.m.MessageBox.success("Form has been submitted successfully IA/PO assignment completed"
                                , {
                                    styleClass: bCompact ? "sapUiSizeCompact" : "",
                                    title: "Success",
                                    actions: [sap.m.MessageBox.Action.OK],
                                    onClose: function (oAction) {
                                        if (oAction === "OK") {
                                            var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                                            oRouter.navTo("inqOverview");

                                        }
                                    }
                                });
                            return 0;

                        }
                    }.bind(this),
                    // error: function (oError) {
                    //     sap.ui.core.BusyIndicator.hide(0);
                    //     if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                    //         sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    //     } else {
                    //         var sMsg = $(oError.responseText).find('message').first().text();
                    //     }
                    //     sap.m.MessageBox.error(sMsg);
                    // }.bind(this)
                    error: (that._fBackEndInvocationError)
                })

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

            fnInvchange: function () {
                var selInv = that.getView().byId("selInv").getSelectedKey();
                if (selInv == "n") {
                    that.getView().byId("pInvAction").setVisible(false);
                } else if (selInv == "y") {
                    that.getView().byId("pInvAction").setVisible(true);
                }
            },


            fnCheckMand: function () {
                //rInternal rExternal
                var retp = 0;
                var rInternal = that.getView().byId("rInternal").getSelected();
                var rExternal = that.getView().byId("rExternal").getSelected();

                if (rInternal == false && rExternal == false) {
                    that.getView().byId("rInternal").setValueState("Error");
                    that.getView().byId("rExternal").setValueState("Error");
                    retp = 1;
                }
                if (rInternal == true) {
                    retp = that.fnCheckMandSch1();

                    // ["ipfd", "dEsd", "dEed"].forEach(function (item) {

                    //         that.getView().byId(item).setValueState("None");
                    //         that.getView().byId(item).setValue("");
                    // });


                }
                retp = that.fnCheckMandSch2();

                if (rExternal == true) {
                    retp = that.fnCheckMandSch3();

                    // ["ipfd", "dEsd", "dEed"].forEach(function (item) {
                    //     if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                    //     ) {
                    //         that.getView().byId(item).setValueState("Error");
                    //         retp = 1;
                    //     }
                    // });

                }
                var oth1 = that.getView().byId("rYes").getSelected();
                if (oth1 == true) {
                    ["dpr"].forEach(function (item) {
                        if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                        ) {
                            that.getView().byId(item).setValueState("Error");
                            retp = 1;
                        }
                    });
                }
                ["dpIA"].forEach(function (item) {
                    if (that.getView().byId(item).getValue() == null || that.getView().byId(item).getValue() == ""
                    ) {
                        that.getView().byId(item).setValueState("Error");
                        retp = 1;
                    }
                });
                if (that.getView().byId("rYes").getSelected() == "" && that.getView().byId("rNo").getSelected() == ""
                ) {
                    that.getView().byId("rYes").setValueState("Error");
                    that.getView().byId("rNo").setValueState("Error");
                    retp = 1;
                }
                return retp;
            },

            fnChnageRd: function (oEvent) {
                var oSelButton = oEvent.getSource().getId().split("--")[2];
                var isSelected = oEvent.mParameters.selected;
                var oth1 = that.getView().byId("rYes").getSelected();
                if (oth1 == true && isSelected == true) {
                    that.getView().byId("ldcsoe").setRequired(true);
                } else {
                    that.getView().byId("ldcsoe").setRequired(false);
                }
                var oth2 = that.getView().byId("rNo").getSelected();

                that.getView().byId("rYes").setValueState("None");
                that.getView().byId("rNo").setValueState("None");
            },

            onSave: function (oEvent) {
                that.onCreate("IS", oEvent);
            },
            onSubmit: function (oEvent) {

                var para = that.fnCheckMand();
                if (para == 0) {
                    that.onCreate("IC", oEvent);
                } else {
                    var oth1 = that.getView().byId("rInternal").getSelected();
                    var oth2 = that.getView().byId("rExternal").getSelected();

                    if (oth1 == true) {
                        that.getView().byId("pDisAction1").setVisible(true);
                        that.getView().byId("pDisAction1").setExpanded(true);

                    }
                    ``
                    that.getView().byId("pDisAction2").setExpanded(true);

                    sap.m.MessageBox.show("Please correct screen Error", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });


                    return 0;
                }
            },

            DateFormat: function (dateVal) {
                var DateInput = dateVal;
                var sMonth = Number(DateInput.getMonth()) + 1;
                var formattedDate = DateInput.getFullYear() + "-" + sMonth.toString() + "-" + DateInput.getDate() + "T05:30:00";
                var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                    pattern: "yyyyMMddHHmmss",
                });
                var oDate = oFormatDate.parse(formattedDate);
                return oDate;
            },


            // fn date future date check
            fnCheckFutDate: function (oEvent) {


                var Idq = oEvent.mParameters.id;
                var Id, Id1;
                if (Idq.includes('dCol7')) {
                    Id = oEvent.mParameters.id;
                    Id1 = Id.replace('dCol7', 'dCol8');

                    var sDate = this.DateFormat(oEvent.getSource().getDateValue());
                    that.getView().byId(Id1).setMinDate(new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate()));

                    if (OffcMemoDate !== null && OffcMemoDate !== "")
                        if (sDate < OffcMemoDate) {
                            sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + OffcMemoDateFormatted + "'", {
                                icon: sap.m.MessageBox.Icon.ERROR,
                                title: "Error"
                            });
                            return;
                        }
                        else if (ChargeSheetDate !== null && ChargeSheetDate !== "")
                            if (sDate < ChargeSheetDate) {
                                sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + ChargeSheetDateFormatted + "'", {
                                    icon: sap.m.MessageBox.Icon.ERROR,
                                    title: "Error"
                                });
                                return;
                            }


                }
                if (Idq.includes('dCol8')) {
                    Id = Idq.replace('dCol8', 'dCol7');
                    Id1 = oEvent.mParameters.id;

                }


                var idate = oEvent.getParameter("newValue");
                var today = new Date().getTime(),
                    idate = idate.split("/");

                idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
                var returndate = (today - idate) < 0;
                if (returndate == true) {
                    sap.m.MessageBox.show("Future Date can not be entered", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    // return 0;
                    that.getView().byId(oEvent.getSource().getId()).setValue();
                }


                else if (returndate == false) {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }

                var fromDate, toDate;
                if (that.getView().byId(Id).getDateValue() != null && that.getView().byId(Id).getDateValue() != "") {
                    if (Id.includes('dCol7')) {

                        fromDate = that.getView().byId(Id).getDateValue();

                        //UAT ---15/11 Setting Preliminary Hearing Min Date Vslue 
                        if (fromDate !== null && fromDate !== "") {
                            that.getView().byId("dpAD5").setMinDate(new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate()));
                        }

                    } else if (Id.includes('dCol8')) {
                        toDate = that.getView().byId(Id).getDateValue();
                    }
                }
                if (that.getView().byId(Id1).getDateValue() != null && that.getView().byId(Id1).getDateValue() != "") {
                    if (Id1.includes('dCol7')) {
                        fromDate = that.getView().byId(Id1).getDateValue();
                    } else if (Id1.includes('dCol8')) {
                        toDate = that.getView().byId(Id1).getDateValue();
                    }
                }
                if (fromDate != null && toDate != null) {
                    var returndate = (toDate.getTime() - fromDate.getTime()) < 0;
                    if (returndate == true) {
                        sap.m.MessageBox.show("From Date can not be greater than to Date", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        // return 0;
                        that.getView().byId(Id).setValue();
                        that.getView().byId(Id1).setValue();


                    } else { }
                }

            },

            // fn date future date check in PO table
            fnCheckFutDate2: function (oEvent) {
                debugger;
                var Idq = oEvent.mParameters.id;
                var Id, Id1;


                if (Idq.includes('dCot7')) {
                    Id = oEvent.mParameters.id;
                    Id1 = Id.replace('dCot7', 'dCot8');

                    var sDate = this.DateFormat(oEvent.getSource().getDateValue());
                    that.getView().byId(Id1).setMinDate(sDate);

                    if (OffcMemoDate !== null && OffcMemoDate !== "")
                        if (sDate < OffcMemoDate) {
                            sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + OffcMemoDateFormatted + "'", {
                                icon: sap.m.MessageBox.Icon.ERROR,
                                title: "Error"
                            });
                            return;
                        }
                        else if (ChargeSheetDate !== null && ChargeSheetDate !== "")
                            if (sDate < ChargeSheetDate) {
                                sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + ChargeSheetDateFormatted + "'", {
                                    icon: sap.m.MessageBox.Icon.ERROR,
                                    title: "Error"
                                });
                                return;
                            }

                }
                if (Idq.includes('dCot8')) {
                    Id = Idq.replace('dCot8', 'dCot7');
                    Id1 = oEvent.mParameters.id;

                }


                var idate = oEvent.getParameter("newValue");
                var today = new Date().getTime(),
                    idate = idate.split("/");



                idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
                var returndate = (today - idate) < 0;
                if (returndate == true) {
                    sap.m.MessageBox.show("Future Date can not be entered", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    // return 0;
                    that.getView().byId(oEvent.getSource().getId()).setValue();
                }

                else if (returndate == false) {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }

                var fromDate, toDate;
                if (that.getView().byId(Id).getDateValue() != null && that.getView().byId(Id).getDateValue() != "") {
                    if (Id.includes('dCot7')) {

                        fromDate = that.getView().byId(Id).getDateValue();

                        //UAT ---15/11 Setting Preliminary Hearing Min Date Vslue 
                        if (fromDate !== null && fromDate !== "") {
                            that.getView().byId("dpAD5").setMinDate(new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate()));
                        }
                    } else if (Id.includes('dCot8')) {
                        toDate = that.getView().byId(Id).getDateValue();
                    }
                }
                if (that.getView().byId(Id1).getDateValue() != null && that.getView().byId(Id1).getDateValue() != "") {
                    if (Id1.includes('dCot7')) {
                        fromDate = that.getView().byId(Id1).getDateValue();
                    } else if (Id1.includes('dCot8')) {
                        toDate = that.getView().byId(Id1).getDateValue();
                    }
                }
                if (fromDate != null && toDate != null) {
                    var returndate = (toDate.getTime() - fromDate.getTime()) < 0;
                    if (returndate == true) {
                        sap.m.MessageBox.show("From Date can not be greater than to Date", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        // return 0;
                        that.getView().byId(Id).setValue();
                        that.getView().byId(Id1).setValue();


                    } else { }
                }

            },

            // fn date future date check in EO table
            fnCheckFutDate1: function (oEvent) {

                var Idq = oEvent.mParameters.id;
                var Id, Id1;
                if (Idq.includes('dEsd')) {
                    Id = oEvent.mParameters.id;
                    Id1 = Id.replace('dEsd', 'dEed');

                    var sDate = this.DateFormat(oEvent.getSource().getDateValue());
                    that.getView().byId(Id1).setMinDate(new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate()));

                    if (OffcMemoDate !== null && OffcMemoDate !== "")
                        if (sDate < OffcMemoDate) {
                            sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + OffcMemoDateFormatted + "'", {
                                icon: sap.m.MessageBox.Icon.ERROR,
                                title: "Error"
                            });
                            return;
                        }
                        else if (ChargeSheetDate !== null && ChargeSheetDate !== "")
                            if (sDate < ChargeSheetDate) {
                                sap.m.MessageBox.show("Start Date cannot be Less than Memorandum or Chargesheet Date  '" + ChargeSheetDateFormatted + "'", {
                                    icon: sap.m.MessageBox.Icon.ERROR,
                                    title: "Error"
                                });
                                return;
                            }

                    //UAT ---15/11 Setting Preliminary Hearing Min Date Vslue 

                    that.getView().byId("dpAD5").setMinDate(new Date(sDate.getFullYear(), sDate.getMonth(), sDate.getDate()));


                }
                var fromDate, toDate;
                fromDate = that.getView().byId("dEsd").getDateValue();

                toDate = that.getView().byId("dEed").getDateValue();

                var idate = oEvent.getParameter("newValue");
                var today = new Date().getTime(),
                    idate = idate.split("/");

                idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
                var returndate = (today - idate) < 0;
                if (returndate == true) {
                    sap.m.MessageBox.show("Future Date can not be entered", {
                        icon: sap.m.MessageBox.Icon.ERROR,
                        title: "Error"
                    });
                    that.getView().byId(oEvent.getSource().getId()).setValue();
                }
                if (fromDate != null && toDate != null) {
                    var returndate = (toDate.getTime() - fromDate.getTime()) < 0;
                    if (returndate == true) {
                        sap.m.MessageBox.show("From Date can not be greater than to Date", {
                            icon: sap.m.MessageBox.Icon.ERROR,
                            title: "Error"
                        });
                        // return 0;
                        that.getView().byId("dEed").setValue();
                        that.getView().byId("dEsd").setValue();


                    }
                    else {
                        that.getView().byId("dEed").setValueState("None");
                        that.getView().byId("dEsd").setValueState("None");

                    }
                }



            },
            //change state for input fields
            fnChangeStateI: function (oEvent) {
                var iAct = that.getView().byId(oEvent.getSource().getId()).getValue();

                if (iAct != null && iAct != "") {
                    that.getView().byId(oEvent.getSource().getId()).setValueState("None");
                }

                // var Everydate = that.getView().byId("dpAD5").mProperties.value;

                // if (Everydate != null && Everydate != "") {

                //     // this.getView().byId("dpAD5").setEditable(false);
                //     // this.getView().byId("PreHear").setVisible(false);
                //     this.getView().byId("PreHeNo").setEnabled(false);
                //     // this.getView().byId("dpDh1").setVisible(false);
                //     this.getView().byId("rInh1").setVisible(false);
                //     this.getView().byId("dpDh2").setVisible(false);

                // }

                // if (Everydate == null && Everydate == "")
                // {
                //     this.getView().byId("PreHear").setVisible(true);
                //     this.getView().byId("PreHeNo").setEnabled(true);
                //     this.getView().byId("dpDh1").setVisible(false);
                //     this.getView().byId("rInh1").setVisible(false);
                //     this.getView().byId("dpDh2").setVisible(false);
                // }
            },
            onPressPrevious: function(oEvent){
               
                var obj = oEvent.getSource().oPropagatedProperties.oModels.InquiryData.oData;
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
                if (!CaseId) {
                    CaseId = "";
                } else {
                    var index = CaseId.indexOf("/");
                    CaseId = CaseId.slice(0, index) + "-" + CaseId.slice(index + 1)
                }
                this.getView().getModel("oGlobalModel").setProperty("/Uprn", obj.Uprn);
                //fomratting uprn 
                if (!obj.Uprn) {
                    var Uprn = "";
                } else {
                    var Uprn = obj.Uprn.split("/")[0] + "-" + obj.Uprn.split("/")[1] + "-" + obj.Uprn.split("/")[2] + "-" + obj.Uprn.split("/")[3] + "-" + obj.Uprn.split("/")[4] + "-" + obj.Uprn.split("/")[5] + "-" + obj.Uprn.split("/")[6];
                }
                this.getView().getModel("oGlobalModel").setProperty("/Pfid", obj.Pernr);
                this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", obj.CaseStatus);

                this.getOwnerComponent().getRouter().navTo("fsaView", {
                    CaseId: CaseId,
                    Uprn: Uprn,
                    Pfid: obj.Pernr,
                    CaseStatus: obj.CaseStatus
                });
            },

            onPressNext: function(oEvent){
                var obj = oEvent.getSource().oPropagatedProperties.oModels.InquiryData.oData;
                this.getView().getModel("oGlobalModel").setProperty("/CaseId", obj.CaseId);
                var CaseId = obj.CaseId;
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
                // this.getView().getModel("oGlobalModel").setProperty("/Pfid", obj.Pernr);
                // this.getView().getModel("oGlobalModel").setProperty("/CaseStatus", obj.CaseStatus);
                this.getOwnerComponent().getRouter().navTo("ssaView", {
                    CaseId: CaseId,
                    Uprn: Uprn,
                    Pfid: obj.Pernr,
                    CaseStatus: obj.CaseStatus
                });
            }
        });
    });
